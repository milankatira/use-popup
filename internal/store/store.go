// Package store reads and writes the MongoDB collections. The names of collections, fields and
// indexes are the ones Prisma created, so existing data keeps working.
package store

import (
	"context"
	"errors"
	"fmt"
	"log/slog"
	"sync"

	"go.mongodb.org/mongo-driver/v2/bson"
	"go.mongodb.org/mongo-driver/v2/mongo"
	"go.mongodb.org/mongo-driver/v2/mongo/options"
	"go.mongodb.org/mongo-driver/v2/x/mongo/driver/connstring"
)

var (
	ErrNotFound    = errors.New("not found")
	ErrDomainTaken = errors.New("domain already added")
)

type Store struct {
	indexes                                       sync.Once
	client                                        *mongo.Client
	users, websites, popups, visits, interactions *mongo.Collection
}

func Connect(uri string) (*Store, error) {
	parsed, err := connstring.ParseAndValidate(uri)
	if err != nil {
		return nil, fmt.Errorf("DATABASE_URL: %w", err)
	}
	if parsed.Database == "" {
		return nil, errors.New("DATABASE_URL must include the database name")
	}
	client, err := mongo.Connect(options.Client().SetMaxPoolSize(20).ApplyURI(uri))
	if err != nil {
		return nil, err
	}
	db := client.Database(parsed.Database)
	return &Store{
		client:       client,
		users:        db.Collection("User"),
		websites:     db.Collection("Website"),
		popups:       db.Collection("Popup"),
		visits:       db.Collection("VisitorStat"),
		interactions: db.Collection("Interaction"),
	}, nil
}

func (s *Store) Close(ctx context.Context) error { return s.client.Disconnect(ctx) }

// ensureIndexes runs before the first write that relies on a unique index. Existing databases have
// them already, so a failure is logged and does not stop the request.
func (s *Store) ensureIndexes(ctx context.Context) {
	s.indexes.Do(func() {
		if err := s.createIndexes(ctx); err != nil {
			slog.Error("indexes were not checked", "error", err)
		}
	})
}

// createIndexes adds the indexes from the old Prisma schema. It does nothing where they exist.
func (s *Store) createIndexes(ctx context.Context) error {
	for _, index := range []struct {
		collection  *mongo.Collection
		field, name string
		unique      bool
	}{
		{s.users, "externalId", "User_externalId_key", true},
		{s.websites, "domain", "Website_domain_key", true},
		{s.popups, "websiteId", "Popup_websiteId_idx", false},
		{s.popups, "userId", "Popup_userId_idx", false},
	} {
		opts := options.Index().SetName(index.name)
		if index.unique {
			opts.SetUnique(true)
		}
		model := mongo.IndexModel{Keys: bson.D{{Key: index.field, Value: 1}}, Options: opts}
		if _, err := index.collection.Indexes().CreateOne(ctx, model); err != nil {
			return fmt.Errorf("index %s: %w", index.name, err)
		}
	}
	return nil
}

func one[T any](result *mongo.SingleResult) (*T, error) {
	var value T
	if err := result.Decode(&value); err != nil {
		if errors.Is(err, mongo.ErrNoDocuments) {
			return nil, ErrNotFound
		}
		return nil, err
	}
	return &value, nil
}

// all never returns a nil slice, so an empty list is [] in JSON.
func all[T any](ctx context.Context, c *mongo.Collection, filter any, opts ...options.Lister[options.FindOptions]) ([]T, error) {
	cursor, err := c.Find(ctx, filter, opts...)
	if err != nil {
		return nil, err
	}
	values := []T{}
	if err := cursor.All(ctx, &values); err != nil {
		return nil, err
	}
	return values, nil
}

func newestFirst(field string) *options.FindOptionsBuilder {
	return options.Find().SetSort(bson.D{{Key: field, Value: -1}})
}

func (s *Store) UserByExternalID(ctx context.Context, externalID string) (*User, error) {
	return one[User](s.users.FindOne(ctx, bson.D{{Key: "externalId", Value: externalID}}))
}

// CreateUser returns the existing user when two requests create the same one.
func (s *Store) CreateUser(ctx context.Context, externalID string, email *string) (*User, error) {
	s.ensureIndexes(ctx)
	created := now()
	user := User{ID: bson.NewObjectID(), ExternalID: externalID, Email: email, CreatedAt: created, UpdatedAt: created}
	if _, err := s.users.InsertOne(ctx, user); err != nil {
		if mongo.IsDuplicateKeyError(err) {
			return s.UserByExternalID(ctx, externalID)
		}
		return nil, err
	}
	return &user, nil
}

func (s *Store) PublicWebsite(ctx context.Context, id bson.ObjectID) (*PublicWebsite, error) {
	website, err := one[Website](s.websites.FindOne(ctx, bson.D{{Key: "_id", Value: id}}))
	if err != nil {
		return nil, err
	}
	website.fillDefaults()
	ofWebsite := bson.D{{Key: "websiteId", Value: id}}
	popups, err := all[Popup](ctx, s.popups, ofWebsite)
	if err != nil {
		return nil, err
	}
	visits, err := all[VisitorStat](ctx, s.visits, ofWebsite)
	if err != nil {
		return nil, err
	}
	return &PublicWebsite{Website: *website, Popups: popups, VisitorStats: visits}, nil
}

func (s *Store) Websites(ctx context.Context, userID bson.ObjectID) ([]Website, error) {
	websites, err := all[Website](ctx, s.websites, bson.D{{Key: "userId", Value: userID}}, newestFirst("createdAt"))
	for i := range websites {
		websites[i].fillDefaults()
	}
	return websites, err
}

func owned(id, userID bson.ObjectID) bson.D {
	return bson.D{{Key: "_id", Value: id}, {Key: "userId", Value: userID}}
}

func (s *Store) Website(ctx context.Context, userID, id bson.ObjectID) (*OwnedWebsite, error) {
	website, err := one[Website](s.websites.FindOne(ctx, owned(id, userID)))
	if err != nil {
		return nil, err
	}
	website.fillDefaults()
	visits, err := all[VisitorStat](ctx, s.visits, bson.D{{Key: "websiteId", Value: id}}, newestFirst("date").SetLimit(1))
	if err != nil {
		return nil, err
	}
	return &OwnedWebsite{Website: *website, VisitorStats: visits}, nil
}

func (s *Store) CreateWebsite(ctx context.Context, userID bson.ObjectID, input NewWebsite) (*Website, error) {
	s.ensureIndexes(ctx)
	created := now()
	website := Website{
		ID: bson.NewObjectID(), Name: input.Name, Domain: input.Domain, UserID: userID,
		StartDelay: input.StartDelay, MessageInterval: input.MessageInterval, HideAfter: input.HideAfter,
		CreatedAt: created, UpdatedAt: created,
	}
	website.fillDefaults()
	if _, err := s.websites.InsertOne(ctx, website); err != nil {
		if mongo.IsDuplicateKeyError(err) {
			return nil, ErrDomainTaken
		}
		return nil, err
	}
	return &website, nil
}

func (s *Store) UpdateTiming(ctx context.Context, userID, id bson.ObjectID, timing Timing) (*Website, error) {
	set := struct {
		Timing    `bson:",inline"`
		UpdatedAt Time `bson:"updatedAt"`
	}{timing, now()}
	website, err := one[Website](s.websites.FindOneAndUpdate(ctx, owned(id, userID), bson.D{{Key: "$set", Value: set}}, returnNew()))
	if err != nil {
		return nil, err
	}
	website.fillDefaults()
	return website, nil
}

func returnNew() *options.FindOneAndUpdateOptionsBuilder {
	return options.FindOneAndUpdate().SetReturnDocument(options.After)
}

// DeleteWebsite also deletes everything that belongs to the website.
func (s *Store) DeleteWebsite(ctx context.Context, userID, id bson.ObjectID) error {
	return s.transaction(ctx, func(ctx context.Context) error {
		if err := deleteOne(ctx, s.websites, owned(id, userID)); err != nil {
			return err
		}
		ofWebsite := bson.D{{Key: "websiteId", Value: id}}
		popups, err := all[Popup](ctx, s.popups, ofWebsite)
		if err != nil {
			return err
		}
		ids := make([]bson.ObjectID, len(popups))
		for i, popup := range popups {
			ids[i] = popup.ID
		}
		if _, err := s.interactions.DeleteMany(ctx, bson.D{{Key: "popupId", Value: bson.D{{Key: "$in", Value: ids}}}}); err != nil {
			return err
		}
		if _, err := s.popups.DeleteMany(ctx, ofWebsite); err != nil {
			return err
		}
		_, err = s.visits.DeleteMany(ctx, ofWebsite)
		return err
	})
}

func (s *Store) Popups(ctx context.Context, userID, websiteID bson.ObjectID) ([]Popup, error) {
	filter := bson.D{{Key: "websiteId", Value: websiteID}, {Key: "userId", Value: userID}}
	return all[Popup](ctx, s.popups, filter, newestFirst("createdAt"))
}

// CreatePopup returns ErrNotFound when the website is not the user's.
func (s *Store) CreatePopup(ctx context.Context, userID, websiteID bson.ObjectID, input NewPopup) (*Popup, error) {
	if _, err := one[Website](s.websites.FindOne(ctx, owned(websiteID, userID))); err != nil {
		return nil, err
	}
	popup := Popup{
		ID: bson.NewObjectID(), Title: input.Title, Description: input.Description, ImageURL: input.ImageURL,
		TimeAgo: input.TimeAgo, WebsiteID: websiteID, UserID: userID, CreatedAt: now(),
	}
	if _, err := s.popups.InsertOne(ctx, popup); err != nil {
		return nil, err
	}
	return &popup, nil
}

func (s *Store) UpdatePopup(ctx context.Context, userID, id bson.ObjectID, changes PopupChanges) (*Popup, error) {
	if changes == (PopupChanges{}) {
		return one[Popup](s.popups.FindOne(ctx, owned(id, userID)))
	}
	return one[Popup](s.popups.FindOneAndUpdate(ctx, owned(id, userID), bson.D{{Key: "$set", Value: changes}}, returnNew()))
}

func (s *Store) DeletePopup(ctx context.Context, userID, id bson.ObjectID) error {
	return s.transaction(ctx, func(ctx context.Context) error {
		if err := deleteOne(ctx, s.popups, owned(id, userID)); err != nil {
			return err
		}
		_, err := s.interactions.DeleteMany(ctx, bson.D{{Key: "popupId", Value: id}})
		return err
	})
}

func deleteOne(ctx context.Context, c *mongo.Collection, filter bson.D) error {
	result, err := c.DeleteOne(ctx, filter)
	if err == nil && result.DeletedCount == 0 {
		return ErrNotFound
	}
	return err
}

// transaction needs a replica set, which Prisma needed as well.
func (s *Store) transaction(ctx context.Context, run func(context.Context) error) error {
	session, err := s.client.StartSession()
	if err != nil {
		return err
	}
	defer session.EndSession(ctx)
	_, err = session.WithTransaction(ctx, func(ctx context.Context) (any, error) { return nil, run(ctx) })
	return err
}

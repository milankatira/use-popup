package store

import (
	"time"

	"go.mongodb.org/mongo-driver/v2/bson"
)

// Timing used when a website has none of its own. The embed widget has the same defaults.
const (
	DefaultStartDelay      int32 = 1200
	DefaultMessageInterval int32 = 2000
	DefaultHideAfter       int32 = 26000
)

// Time is stored as a BSON date and written to JSON the way JavaScript writes dates.
type Time struct{ time.Time }

func now() Time { return Time{time.Now().UTC().Truncate(time.Millisecond)} }

func (t Time) MarshalJSON() ([]byte, error) {
	return []byte(t.UTC().Format(`"2006-01-02T15:04:05.000Z"`)), nil
}

func (t Time) MarshalBSONValue() (byte, []byte, error) {
	kind, data, err := bson.MarshalValue(t.Time)
	return byte(kind), data, err
}

func (t *Time) UnmarshalBSONValue(kind byte, data []byte) error {
	return bson.UnmarshalValue(bson.Type(kind), data, &t.Time)
}

type User struct {
	ID         bson.ObjectID `bson:"_id" json:"id"`
	Name       *string       `bson:"name,omitempty" json:"name"`
	Email      *string       `bson:"email,omitempty" json:"email"`
	ImageURL   *string       `bson:"imageUrl,omitempty" json:"imageUrl"`
	ExternalID string        `bson:"externalId" json:"externalId"`
	CreatedAt  Time          `bson:"createdAt" json:"createdAt"`
	UpdatedAt  Time          `bson:"updatedAt" json:"updatedAt"`
}

type Website struct {
	ID              bson.ObjectID `bson:"_id" json:"id"`
	Domain          string        `bson:"domain" json:"domain"`
	Name            string        `bson:"name" json:"name"`
	Icon            *string       `bson:"icon,omitempty" json:"icon"`
	StartDelay      *int32        `bson:"startDelay" json:"startDelay"`
	MessageInterval *int32        `bson:"messageInterval" json:"messageInterval"`
	HideAfter       *int32        `bson:"hideAfter" json:"hideAfter"`
	UserID          bson.ObjectID `bson:"userId" json:"userId"`
	CreatedAt       Time          `bson:"createdAt" json:"createdAt"`
	UpdatedAt       Time          `bson:"updatedAt" json:"updatedAt"`
}

// fillDefaults covers documents saved before a timing field existed.
func (w *Website) fillDefaults() {
	for _, field := range []struct {
		value    **int32
		fallback int32
	}{
		{&w.StartDelay, DefaultStartDelay},
		{&w.MessageInterval, DefaultMessageInterval},
		{&w.HideAfter, DefaultHideAfter},
	} {
		if *field.value == nil {
			*field.value = &field.fallback
		}
	}
}

type Popup struct {
	ID          bson.ObjectID `bson:"_id" json:"id"`
	Title       string        `bson:"title" json:"title"`
	Description *string       `bson:"description,omitempty" json:"description"`
	ImageURL    *string       `bson:"imageUrl,omitempty" json:"imageUrl"`
	TimeAgo     int32         `bson:"timeAgo" json:"timeAgo"`
	WebsiteID   bson.ObjectID `bson:"websiteId" json:"websiteId"`
	UserID      bson.ObjectID `bson:"userId" json:"userId"`
	CreatedAt   Time          `bson:"createdAt" json:"createdAt"`
}

type VisitorStat struct {
	ID        bson.ObjectID `bson:"_id" json:"id"`
	WebsiteID bson.ObjectID `bson:"websiteId" json:"websiteId"`
	Count     int32         `bson:"count" json:"count"`
	Date      Time          `bson:"date" json:"date"`
	Period    string        `bson:"period" json:"period"`
}

// PublicWebsite is what the embed widget loads.
type PublicWebsite struct {
	Website
	Popups       []Popup       `json:"popups"`
	VisitorStats []VisitorStat `json:"visitorStats"`
}

// OwnedWebsite is what the dashboard loads. VisitorStats holds the latest entry, if there is one.
type OwnedWebsite struct {
	Website
	VisitorStats []VisitorStat `json:"visitorStats"`
}

type NewWebsite struct {
	Name, Domain                           string
	StartDelay, MessageInterval, HideAfter *int32
}

// Timing holds the settings to change. A nil field stays as it is.
type Timing struct {
	StartDelay      *int32 `bson:"startDelay,omitempty"`
	MessageInterval *int32 `bson:"messageInterval,omitempty"`
	HideAfter       *int32 `bson:"hideAfter,omitempty"`
}

type NewPopup struct {
	Title                 string
	Description, ImageURL *string
	TimeAgo               int32
}

// PopupChanges holds the fields to change. A nil field stays as it is, and an empty string clears it.
type PopupChanges struct {
	Title       *string `bson:"title,omitempty"`
	Description *string `bson:"description,omitempty"`
	ImageURL    *string `bson:"imageUrl,omitempty"`
	TimeAgo     *int32  `bson:"timeAgo,omitempty"`
}

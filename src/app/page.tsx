'use client'
import { motion, useScroll, useTransform } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { ArrowRight, TrendingUp, Timer, Users, Shield, Gift } from 'lucide-react';
import { SignedIn, SignedOut } from '@clerk/nextjs';
import Link from 'next/link';
import CustomerJourneySection from '@/components/home/CustomerJourneySection';
import { Bell, BellRing, Settings } from 'lucide-react';

function App() {
  const { scrollYProgress } = useScroll();
  const opacity = useTransform(scrollYProgress, [0, 0.2], [1, 0]);
  const scale = useTransform(scrollYProgress, [0, 0.2], [1, 0.95]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-orange-50 text-gray-800">
      {/* Navigation */}
      <motion.nav
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ type: "spring", stiffness: 100 }}
        className="fixed top-0 left-0 right-0 bg-white/80 backdrop-blur-md z-50 border-b border-orange-100"
      >
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="text-xl font-bold gradient-text"
          >
            usePopup
          </motion.div>

          <SignedOut>
            <Link href={'/sign-in'}>
              <Button variant="ghost" className="text-orange-600 hover:text-orange-700 hover:bg-orange-50">Login</Button>
            </Link>
          </SignedOut>
          <SignedIn>
            <Link href='/dashboard'>
              <Button variant="ghost" className="text-orange-600 hover:text-orange-700 hover:bg-orange-50">Dashboard</Button>
            </Link>
          </SignedIn>
        </div>
      </motion.nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 overflow-hidden">
        <div className="container mx-auto px-4">
          <motion.div
            style={{ opacity, scale }}
            className="max-w-4xl mx-auto text-center"
          >
            <motion.h1
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="text-5xl md:text-7xl font-bold leading-tight mb-6 mt-40"
            >
              Simple & Powerful <span className="gradient-text">Popup Builder</span>
            </motion.h1>

            <motion.p
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.6 }}
              className="text-xl text-gray-600 mb-8"
            >
              Create beautiful notifications in minutes. No coding required.
            </motion.p>

            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.8 }}
              className="flex flex-col sm:flex-row items-center justify-center gap-4"
            >
              <Button
                size="lg"
                className="bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white px-8 group relative overflow-hidden"
              >
                <motion.div
                  className="absolute inset-0 bg-white/20"
                  initial={{ x: "-100%" }}
                  animate={{ x: "200%" }}
                  transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
                />
                Start Free Trial
                <motion.span
                  initial={{ x: 0 }}
                  animate={{ x: [0, 4, 0] }}
                  transition={{ repeat: Infinity, duration: 1.5 }}
                >
                  <ArrowRight className="ml-2 w-4 h-4" />
                </motion.span>
              </Button>
            </motion.div>


          </motion.div>
        </div>
      </section>

      {/* Features Grid - Update to show actual features */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto grid md:grid-cols-3 gap-8">
            {[
              {
                icon: Settings,
                title: "Easy Setup",
                description: "Configure start delay and message intervals",
                gradient: "from-orange-400 to-orange-500"
              },
              {
                icon: Bell,
                title: "Custom Notifications",
                description: "Create your own notification content",
                gradient: "from-orange-500 to-orange-600"
              },
              {
                icon: Timer,
                title: "Timing Control",
                description: "Set perfect timing for your messages",
                gradient: "from-orange-600 to-orange-700"
              }
            ].map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.2 }}
                whileHover={{ scale: 1.05 }}
                className="gradient-border"
              >
                <div className="p-6">
                  <div className={`w-12 h-12 rounded-lg bg-gradient-to-r ${feature.gradient} flex items-center justify-center mb-4`}>
                    <feature.icon className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">{feature.title}</h3>
                  <p className="text-gray-600">{feature.description}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
      <CustomerJourneySection />
      {/* Buy Today Section */}
      {/* Testimonials Section */}
      {/* <section className="py-24 bg-white">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto text-center mb-16">
              <motion.h2
                initial={{ y: 20, opacity: 0 }}
                whileInView={{ y: 0, opacity: 1 }}
                className="text-4xl md:text-5xl font-bold mb-6"
              >
                Loved by marketers worldwide
              </motion.h2>
              <motion.p
                initial={{ y: 20, opacity: 0 }}
                whileInView={{ y: 0, opacity: 1 }}
                className="text-xl text-gray-600"
              >
                See what our customers have to say
              </motion.p>
            </div>

            <div className="max-w-7xl mx-auto grid md:grid-cols-3 gap-8">
              {[
                {
                  quote: "Increased our conversion rate by 156% in just two weeks",
                  author: "Sarah Johnson",
                  role: "Marketing Director",
                  company: "TechCorp"
                },
                {
                  quote: "The easiest way to create high-converting popups",
                  author: "Mike Williams",
                  role: "E-commerce Manager",
                  company: "StyleStore"
                },
                {
                  quote: "Better than any other popup builder we've tried",
                  author: "Lisa Chen",
                  role: "Growth Lead",
                  company: "StartupX"
                }
              ].map((testimonial, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-gray-50 rounded-3xl p-8 relative"
                >
                  <div className="mb-8">
                    <Quote className="w-12 h-12 text-orange-500 opacity-20" />
                  </div>
                  <p className="text-lg text-gray-700 mb-6">{testimonial.quote}</p>
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-r from-orange-500 to-orange-600" />
                    <div>
                      <p className="font-semibold">{testimonial.author}</p>
                      <p className="text-sm text-gray-600">{testimonial.role}, {testimonial.company}</p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section> */}
      {/* Results Section */}
      <section className="py-16 bg-gradient-to-b from-orange-50 to-white">
        <div className="container mx-auto px-4">
          <div className="max-w-5xl mx-auto grid md:grid-cols-3 gap-8">
            {[
              { icon: TrendingUp, stat: "156%", text: "Average Conversion Increase" },
              { icon: Users, stat: "100+", text: "Happy Customers" },
              { icon: Timer, stat: "5 min", text: "Setup Time" }
            ].map((item, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.2 }}
                whileHover={{ scale: 1.05 }}
                className="bg-white rounded-2xl p-6 text-center shadow-lg shadow-orange-100/50"
              >
                <div className="bg-gradient-to-r from-orange-500 to-orange-600 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <item.icon className="w-8 h-8 text-white" />
                </div>
                <motion.div
                  initial={{ scale: 0.8 }}
                  whileInView={{ scale: 1 }}
                  className="text-3xl font-bold gradient-text mb-2"
                >
                  {item.stat}
                </motion.div>
                <p className="text-gray-600">{item.text}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>


      {/* CTA Section */}
      <section className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-[#FF6B2C] to-[#FF8F5C]" />
        <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-10" />

        <div className="container mx-auto px-4 relative">
          <div className="max-w-4xl mx-auto text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              className="bg-white/10 backdrop-blur-sm w-fit mx-auto px-6 py-2 rounded-full mb-8"
            >
              <span className="text-white text-sm flex items-center gap-2">
                <span className="animate-pulse">🎁</span> Free Forever Plan Available
              </span>
            </motion.div>

            <motion.h2
              initial={{ y: 20, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              className="text-4xl md:text-5xl font-bold text-white mb-6"
            >
              Start Converting Visitors <br />
              <span className="text-white/90">Without Paying a Penny</span>
            </motion.h2>

            <motion.p
              initial={{ y: 20, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="text-xl text-white/80 mb-12"
            >
              Get started in 5 minutes. No credit card required.
            </motion.p>

            <motion.div
              initial={{ y: 20, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="flex flex-col sm:flex-row items-center justify-center gap-4"
            >
              <Button
                size="lg"
                className="bg-white hover:bg-white/90 text-[#FF6B2C] px-8 py-6 text-lg rounded-full shadow-lg hover:shadow-xl transition-all duration-300 flex items-center font-semibold"
              >
                Try For Free
                <motion.span
                  animate={{ x: [0, 4, 0] }}
                  transition={{ repeat: Infinity, duration: 1.5 }}
                >
                  <ArrowRight className="ml-2 w-5 h-5" />
                </motion.span>
              </Button>

            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="mt-12 flex items-center justify-center gap-2 text-white/80"
            >
              <Shield className="w-4 h-4" />
              <span className="text-sm">No credit card • Cancel anytime • Free forever plan</span>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Notification Examples Section */}
      <section className="py-24 bg-white">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center mb-16">
            <motion.h2
              initial={{ y: 20, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              className="text-4xl md:text-5xl font-bold mb-6"
            >
              Create engaging notifications
            </motion.h2>
            <motion.p
              initial={{ y: 20, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              className="text-xl text-gray-600"
            >
              Design your own custom notifications with our simple interface
            </motion.p>
          </div>

          <div className="max-w-3xl mx-auto space-y-4">
            {[
              {
                icon: Shield,
                title: "Security Update",
                description: "A critical patch has been installed",
                time: "now",
                bgColor: "bg-gray-100"
              },
              {
                icon: BellRing,
                title: "Community Poll",
                description: "Vote on our next feature update",
                time: "1s",
                bgColor: "bg-gray-100"
              },
              {
                icon: Gift,
                title: "Weekend Offer",
                description: "Enjoy a 50% discount on premium features",
                time: "2s",
                bgColor: "bg-gray-100"
              }
            ].map((notification, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.2 }}
                className={`${notification.bgColor} rounded-2xl p-4 flex items-center gap-4 hover:bg-gray-200 transition-colors duration-200`}
              >
                <div className="shrink-0 w-12 h-12 rounded-xl bg-white flex items-center justify-center">
                  <notification.icon className="w-6 h-6 text-orange-500" />
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-semibold text-gray-900">{notification.title}</h3>
                  <p className="text-gray-600">{notification.description}</p>
                </div>
                <div className="text-sm text-gray-500">{notification.time}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>


      {/* Bento Grid Features Section */}
      <section className="py-24 bg-gradient-to-b from-white to-gray-50">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center mb-16">
            <motion.h2
              initial={{ y: 20, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              className="text-4xl md:text-5xl font-bold mb-6"
            >
              Simple yet powerful features
            </motion.h2>
            <motion.p
              initial={{ y: 20, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              className="text-xl text-gray-600"
            >
              Everything you need to engage your visitors
            </motion.p>
          </div>

          <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              {
                title: "Start Delay Control",
                description: "Set when your notifications should start appearing",
                icon: Timer,
                gradient: "from-orange-500 to-orange-600",
                size: "md:col-span-1"
              },
              {
                title: "Message Intervals",
                description: "Control the timing between notifications",
                icon: Settings,
                gradient: "from-orange-500 to-orange-600",
                size: "md:col-span-1"
              }
            ].map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className={`${feature.size} group cursor-pointer`}
              >
                <div className="h-full bg-white rounded-3xl p-8 hover:bg-gradient-to-b hover:from-white hover:to-gray-50 transition-all duration-300 border border-gray-100 shadow-sm hover:shadow-md">
                  <div className={`w-12 h-12 rounded-2xl bg-gradient-to-r ${feature.gradient} flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300`}>
                    <feature.icon className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-2xl font-semibold mb-4">{feature.title}</h3>
                  <p className="text-gray-600">{feature.description}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Integration Section */}
      {/* <section className="py-24 bg-white">
        <div className="container mx-auto px-4">
          <div className="max-w-7xl mx-auto grid md:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              className="space-y-6"
            >
              <h2 className="text-4xl md:text-5xl font-bold leading-tight">
                Integrate with your <br />
                <span className="gradient-text">favorite tools</span>
              </h2>
              <p className="text-xl text-gray-600">
                Connect with your existing tools and workflows seamlessly
              </p>
              <div className="grid grid-cols-2 gap-4">
                {[
                  "Mailchimp",
                  "Zapier",
                  "Slack",
                  "Google Analytics",
                  "HubSpot",
                  "Shopify"
                ].map((tool, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="flex items-center space-x-2 bg-gray-50 p-4 rounded-xl"
                  >
                    <div className="w-8 h-8 rounded-full bg-gradient-to-r from-orange-500 to-orange-600" />
                    <span className="font-medium">{tool}</span>
                  </motion.div>
                ))}
              </div>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              className="grid grid-cols-2 gap-6"
            >
              {[...Array(4)].map((_, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, scale: 0.8 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.1 }}
                  className="aspect-square bg-gray-50 rounded-3xl p-6 flex items-center justify-center"
                >
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-r from-orange-500 to-orange-600" />
                </motion.div>
              ))}
            </motion.div>
          </div>
        </div>
      </section> */}
      {/* <ScarcityBadge /> */}
      {/* Footer */}
      <footer className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="max-w-7xl mx-auto flex flex-col items-center text-center">
            <motion.div
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="border-t border-gray-200 w-full pt-8"
            >
              <p className="text-center text-gray-600">
                © {new Date().getFullYear()} usePopup. All rights reserved.
              </p>
            </motion.div>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
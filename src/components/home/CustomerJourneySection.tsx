'use client'
import { motion } from 'framer-motion';

const CustomArrow = () => (
  <svg
    className="shrink-0 w-8 fill-[#f5e2d0]/60" // Reduced size for better mobile view
    viewBox="0 0 138 138"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <g>
      <path fillRule="evenodd" clipRule="evenodd" d="M72.9644 5.31431C98.8774 43.8211 83.3812 88.048 54.9567 120.735C54.4696 121.298 54.5274 122.151 55.0896 122.639C55.6518 123.126 56.5051 123.068 56.9922 122.506C86.2147 88.9044 101.84 43.3918 75.2003 3.80657C74.7866 3.18904 73.9486 3.02602 73.3287 3.44222C72.7113 3.85613 72.5484 4.69426 72.9644 5.31431Z"></path>
      <path fillRule="evenodd" clipRule="evenodd" d="M56.5084 121.007C56.9835 118.685 57.6119 115.777 57.6736 115.445C59.3456 106.446 59.5323 97.67 58.4433 88.5628C58.3558 87.8236 57.6824 87.2948 56.9433 87.3824C56.2042 87.4699 55.6756 88.1435 55.7631 88.8828C56.8219 97.7138 56.6432 106.225 55.0203 114.954C54.926 115.463 53.5093 121.999 53.3221 123.342C53.2427 123.893 53.3688 124.229 53.4061 124.305C53.5887 124.719 53.8782 124.911 54.1287 125.015C54.4123 125.13 54.9267 125.205 55.5376 124.926C56.1758 124.631 57.3434 123.699 57.6571 123.487C62.3995 120.309 67.4155 116.348 72.791 113.634C77.9171 111.045 83.3769 109.588 89.255 111.269C89.9704 111.475 90.7181 111.057 90.9235 110.342C91.1288 109.626 90.7117 108.878 89.9963 108.673C83.424 106.794 77.3049 108.33 71.5763 111.223C66.2328 113.922 61.2322 117.814 56.5084 121.007Z"></path>
    </g>
  </svg>
);

export default function CustomerJourneySection() {
  return (
    <section className="py-20 bg-[#E86C3A] mt-10">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="max-w-4xl mx-auto text-center"
        >
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-6xl md:text-7xl font-bold text-white mb-8"
          >
           {` 97% of visitors aren't ready to buy`}
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="text-2xl text-white/90 mb-16 max-w-3xl mx-auto leading-relaxed"
          >
            All the time and money spent on ads, SEO, and content
            marketing goes to waste. Potential customers leave and never
            come back.
          </motion.p>

          <div className="grid md:grid-cols-3 gap-8 md:gap-16 relative">
            {[
              {
                emoji: "🤔",
                title: "Potential customer is interested",
                delay: 0.6
              },
              {
                emoji: "😐",
                title: "Doesn't find a reason to buy",
                subtitle: "right now",
                delay: 0.8
              },
              {
                emoji: "😷",
                title: "Leaves and never",
                subtitle: "comes back",
                delay: 1.0
              }
            ].map((step, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: step.delay }}
                className="flex flex-col items-center relative"
              >
                <motion.div
                  className="text-7xl mb-8"
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                >
                  {step.emoji}
                </motion.div>
                <h3 className="text-white text-xl font-medium">
                  {step.title}
                  {step.subtitle && (
                    <span className="block text-white/80 mt-1">{step.subtitle}</span>
                  )}
                </h3>

                {index < 2 && (
                  <>
                    {/* Desktop Arrow */}
                    <motion.div
                      className="hidden md:block absolute right-[-2rem] top-[30%] -translate-y-1/2"
                      initial={{ x: -10, opacity: 0 }}
                      whileInView={{ x: 0, opacity: 1 }}
                      transition={{ delay: step.delay + 0.2 }}
                    >
                      <div className="transform -rotate-90">
                        <CustomArrow />
                      </div>
                    </motion.div>

                    {/* Mobile Arrow */}
                    <motion.div
                      className="md:hidden w-full flex justify-center mt-16" // Increased spacing
                      initial={{ y: -10, opacity: 0 }}
                      whileInView={{ y: 0, opacity: 1 }}
                      transition={{ delay: step.delay + 0.2 }}
                    >
                      <div className="transform rotate-[45deg]"> {/* Adjusted rotation for curved appearance */}
                        <CustomArrow />
                      </div>
                    </motion.div>
                  </>
                )}
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}

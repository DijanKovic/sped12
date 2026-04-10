import Link from 'next/link';
import { Button } from '@/components/ui';

export default function Home() {
  return (
    <main className="flex-1">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-blue-600 to-blue-800 text-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-5xl font-bold mb-6">
            Personalized Online Tutoring
          </h1>
          <p className="text-xl mb-8 max-w-2xl mx-auto">
            Expert 1-on-1 tutoring in Math, ELA, and Science. Adaptive placement testing meets world-class instruction.
          </p>
          <div className="flex gap-4 justify-center">
            <Link href="/signup">
              <Button variant="success" size="lg" className="bg-white text-blue-600 hover:bg-gray-100">
                Start Free Trial
              </Button>
            </Link>
            <Link href="#features">
              <Button variant="secondary" size="lg" className="border-2 border-white text-white">
                Learn More
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 bg-gray-50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center mb-16">Why Choose ROAVe?</h2>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                title: 'Adaptive Testing',
                description: 'Smart placement tests that identify exactly where your child needs help.',
              },
              {
                title: 'Expert Tutors',
                description: 'Vetted, experienced educators who adapt to your child\'s learning style.',
              },
              {
                title: 'Live Classes',
                description: 'Interactive 1-on-1 sessions with Google Meet integration and instant feedback.',
              },
              {
                title: 'Progress Tracking',
                description: 'Detailed reports showing growth across all subjects and topics.',
              },
              {
                title: 'Flexible Scheduling',
                description: 'Book classes at your convenience with flexible pricing options.',
              },
              {
                title: 'Affordable',
                description: 'High-quality tutoring at prices that work for families.',
              },
            ].map((feature, i) => (
              <div key={i} className="bg-white p-8 rounded-lg border border-gray-200">
                <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
                <p className="text-gray-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center mb-16">Simple, Transparent Pricing</h2>
          <div className="grid md:grid-cols-2 gap-8">
            {[
              {
                name: 'Starter',
                classes: 4,
                price: '$60',
                description: 'Perfect for getting started',
              },
              {
                name: 'Growth',
                classes: 8,
                price: '$110',
                description: 'Best value for ongoing learning',
              },
            ].map((plan, i) => (
              <div key={i} className="bg-white p-8 rounded-lg border border-gray-200">
                <h3 className="text-2xl font-bold mb-2">{plan.name}</h3>
                <p className="text-gray-600 mb-4">{plan.description}</p>
                <div className="mb-6">
                  <p className="text-4xl font-bold text-blue-600">{plan.price}</p>
                  <p className="text-gray-600 text-sm">{plan.classes} classes</p>
                </div>
                <Link href="/signup">
                  <Button variant="primary" size="md" className="w-full">
                    Get Started
                  </Button>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-blue-600 text-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold mb-6">Ready to get started?</h2>
          <p className="text-lg mb-8">Take the free placement test and meet your tutor today.</p>
          <Link href="/signup">
            <Button variant="success" size="lg" className="bg-white text-blue-600 hover:bg-gray-100">
              Start Free Trial
            </Button>
          </Link>
        </div>
      </section>
    </main>
  );
}

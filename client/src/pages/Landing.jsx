import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Clock, Users, Bell, Zap, Shield, BarChart2, ArrowRight, CheckCircle } from 'lucide-react';

const features = [
  { icon: Clock, title: 'Real-time Estimates', desc: 'See exactly how long your wait will be with live queue updates.' },
  { icon: Users, title: 'Virtual Queue', desc: 'Join from anywhere. No need to physically stand in line.' },
  { icon: Bell, title: 'Instant Notifications', desc: 'Get called when it\'s your turn with ticket numbers.' },
  { icon: Zap, title: 'Fast & Reliable', desc: 'Built for high-traffic environments with instant responses.' },
  { icon: Shield, title: 'Secure Auth', desc: 'JWT-based authentication for both users and admins.' },
  { icon: BarChart2, title: 'Admin Analytics', desc: 'Full queue management and control from the admin panel.' },
];

const usecases = ['Barbershops', 'Clinics & Hospitals', 'Government Offices', 'Cafes & Restaurants', 'Banks', 'Salons'];

export default function Landing() {
  const { user, isAdmin } = useAuth();

  return (
    <div className="min-h-screen mesh-bg">
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-20 left-10 w-72 h-72 bg-lavender-300/20 rounded-full blur-3xl" />
          <div className="absolute bottom-10 right-20 w-96 h-96 bg-lavender-500/10 rounded-full blur-3xl" />
        </div>

        <div className="relative max-w-5xl mx-auto px-4 sm:px-6 pt-20 pb-24 text-center animate-fade-in">
          <div className="inline-flex items-center gap-2 bg-lavender-100 text-lavender-700 text-xs font-semibold px-4 py-1.5 rounded-full mb-6 border border-lavender-200">
            <span className="w-1.5 h-1.5 rounded-full bg-lavender-500 animate-pulse" />
            Queue Management Reimagined
          </div>

          <h1 className="font-display text-5xl sm:text-6xl md:text-7xl font-bold text-gray-800 leading-tight mb-6">
            Smart Queues for<br />
            <span className="text-gradient">Modern Businesses</span>
          </h1>

          <p className="text-lg sm:text-xl text-gray-500 max-w-2xl mx-auto mb-10 leading-relaxed">
            Let customers join, track, and manage their queue position virtually. Perfect for clinics, barbershops, cafes, and any service-based business.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            {user ? (
              <Link to={isAdmin ? '/admin' : '/dashboard'} className="btn-primary flex items-center gap-2 text-base">
                Go to Dashboard <ArrowRight size={16} />
              </Link>
            ) : (
              <>
                <Link to="/register" className="btn-primary flex items-center gap-2 text-base shadow-lg shadow-lavender-200">
                  Start for Free <ArrowRight size={16} />
                </Link>
                <Link to="/login" className="btn-secondary flex items-center gap-2 text-base">
                  Sign In
                </Link>
              </>
            )}
            <Link to="/live" className="text-sm text-lavender-600 hover:text-lavender-700 font-medium underline underline-offset-4">
              View live queue →
            </Link>
          </div>

          {/* Ticket preview */}
          <div className="mt-16 flex justify-center">
            <div className="relative">
              <div className="ticket-gradient rounded-3xl p-8 shadow-2xl shadow-lavender-300/40 w-72 text-white transform rotate-2 hover:rotate-0 transition-transform duration-300">
                <div className="text-xs font-semibold opacity-75 uppercase tracking-widest mb-1">Your Ticket</div>
                <div className="text-7xl font-display font-bold mb-2">#42</div>
                <div className="text-sm opacity-80">Barber Shop Queue</div>
                <div className="mt-4 pt-4 border-t border-white/20 flex justify-between text-xs opacity-75">
                  <span>Position: 3rd</span>
                  <span>~10 min wait</span>
                </div>
              </div>
              <div className="absolute -bottom-3 -right-3 w-16 h-16 bg-emerald-400 rounded-2xl flex items-center justify-center shadow-lg transform -rotate-6">
                <CheckCircle size={28} className="text-white" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Use Cases */}
      <section className="py-16 bg-white/60">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <p className="text-center text-sm font-semibold text-lavender-500 uppercase tracking-widest mb-6">Perfect For</p>
          <div className="flex flex-wrap justify-center gap-3">
            {usecases.map((u) => (
              <span key={u} className="px-5 py-2 rounded-full bg-lavender-100 text-lavender-700 font-medium text-sm border border-lavender-200">
                {u}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-14">
            <h2 className="font-display text-4xl font-bold text-gray-800 mb-4">Everything you need</h2>
            <p className="text-gray-500 text-lg">Powerful tools for businesses and customers alike</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="card hover:shadow-md hover:border-lavender-200 transition-all duration-200 group">
                <div className="w-11 h-11 rounded-xl bg-lavender-100 flex items-center justify-center mb-4 group-hover:bg-lavender-200 transition-colors">
                  <Icon size={20} className="text-lavender-600" />
                </div>
                <h3 className="font-semibold text-gray-800 mb-2">{title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-gradient-to-r from-lavender-600 to-lavender-400">
        <div className="max-w-3xl mx-auto px-4 text-center">
          <h2 className="font-display text-4xl font-bold text-white mb-4">Ready to eliminate the wait?</h2>
          <p className="text-lavender-100 text-lg mb-8">Join thousands of businesses using SmartQueue to serve customers better.</p>
          <Link to="/register" className="inline-flex items-center gap-2 bg-white text-lavender-600 font-semibold px-8 py-4 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-200 hover:-translate-y-0.5">
            Get Started Free <ArrowRight size={18} />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 text-center text-sm text-gray-400 border-t border-lavender-100">
        <p>© 2024 SmartQueueSystem — Built with ❤️ for modern service businesses</p>
      </footer>
    </div>
  );
}

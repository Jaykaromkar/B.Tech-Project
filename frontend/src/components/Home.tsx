import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { User } from '@supabase/supabase-js';

interface HomeProps {
  user: User | null;
}

export default function Home({ user }: HomeProps) {
  const [isMenuOpen, setIsMenuOpen] = useState<boolean>(false)
  const navigate = useNavigate()

  const handleGetStarted = () => {
    if (user) {
      navigate('/dashboard')
    } else {
      navigate('/auth')
    }
  }

  const handleLogin = () => {
    navigate('/auth')
  }

  const handleRegister = () => {
    navigate('/auth?mode=register')
  }

  const handleLogout = async () => {
    const { supabase } = await import('../lib/supabase')
    await supabase.auth.signOut()
    navigate('/')
  }

  const handleContactSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    const formData = new FormData(form)

    const name = (formData.get('name') as string) || ''
    const email = (formData.get('email') as string) || ''
    const subject = (formData.get('subject') as string) || 'Contact from website'
    const message = (formData.get('message') as string) || ''
    const sendCopy = formData.get('send_copy') ? true : false

    const payload = { name, email, subject, message, send_copy: sendCopy }

    // Try backend contact endpoint first; fallback to mailto if unavailable
    try {
      // Vite env var support; fall back to localhost
      // eslint-disable-next-line @typescript-eslint/ban-ts-comment
      // @ts-ignore
      const apiRoot = import.meta?.env?.VITE_API_URL || 'http://localhost:8000'
      const res = await fetch(`${apiRoot.replace(/\/$/, '')}/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      if (res.ok) {
        form.reset()
        // eslint-disable-next-line no-alert
        alert('Thank you — your message was sent successfully.')
        return
      }
      // else fallthrough to mailto fallback
    } catch (err) {
      // network or CORS error — use mailto fallback
      // continue to fallback below
    }

    // If we reach here, backend send failed — do NOT fall back to mail client.
    // Notify the user and log the failure for server-side debugging.
    // eslint-disable-next-line no-alert
    alert('Unable to send message from the website right now. Please try again later.')
    // Optionally copy content so user can paste it into their email client manually
    try {
      const content = `Subject: ${subject}\n\nName: ${name}\nEmail: ${email}\n\n${message}`
      await navigator.clipboard.writeText(content)
    } catch (_) {
      // ignore clipboard failures
    }
  }

  // Contact helpers (email/tel/maps/copy)
  const contactEmail = 'ayushjagtap007@gmail.com'
  const contactPhone = '+1 (800) 123-4567'
  const contactAddress = '123 AI Avenue, San Francisco, CA 94103'

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      // small non-blocking confirmation
      // eslint-disable-next-line no-alert
      alert('Copied to clipboard')
    } catch (err) {
      // fallback: prompt with content
      // eslint-disable-next-line no-alert
      prompt('Copy this value', text)
    }
  }

  const handleEmailClick = (email = contactEmail) => {
    // open mail client
    window.location.href = `mailto:${email}`
  }

  const handlePhoneClick = (phone = contactPhone) => {
    const isMobile = /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent)
    if (isMobile) {
      window.location.href = `tel:${phone.replace(/[^+0-9]/g, '')}`
    } else {
      // copy to clipboard on desktop
      copyToClipboard(phone)
    }
  }

  const handleAddressClick = (address = contactAddress) => {
    const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`
    window.open(url, '_blank')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* Navigation Bar */}
      <nav className="bg-slate-900/80 backdrop-blur-md border-b border-purple-500/20 sticky top-0 z-50 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <h1 className="text-2xl font-bold bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">Precise AI</h1>
              </div>
            </div>

            {/* Desktop Navigation - All moved to right */}
            <div className="hidden md:flex items-center space-x-8">
              {/* Navigation Links */}
              <div className="flex items-baseline space-x-8">
                <div className="relative">
                  <button className="text-gray-300 hover:text-cyan-400 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 flex items-center hover:bg-purple-500/10">
                    Services 
                    <svg className="ml-1 w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>
                </div>
                
                <a href="#features" className="text-gray-300 hover:text-cyan-400 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 hover:bg-purple-500/10">
                  Features
                </a>
                
                <a href="#pricing" className="text-gray-300 hover:text-cyan-400 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 hover:bg-purple-500/10">
                  Pricing
                </a>
                
                <a href="#contact" className="text-gray-300 hover:text-cyan-400 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 hover:bg-purple-500/10">
                  Contact
                </a>
              </div>

              {/* Authentication Buttons */}
              <div className="flex items-center space-x-4">
                {user ? (
                  <>
                    <button 
                      onClick={handleLogout}
                      className="text-gray-300 hover:text-cyan-400 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200"
                    >
                      Log out
                    </button>
                    <button
                      onClick={() => navigate('/dashboard')}
                      className="bg-gradient-to-r from-cyan-500 to-purple-600 hover:from-cyan-600 hover:to-purple-700 text-white px-6 py-2 rounded-lg text-sm font-medium transition-all duration-200 shadow-lg hover:shadow-cyan-500/50"
                    >
                      Dashboard
                    </button>
                  </>
                ) : (
                  <>
                    <button 
                      onClick={handleLogin}
                      className="text-gray-300 hover:text-cyan-400 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200"
                    >
                      Sign in
                    </button>
                    <button
                      onClick={handleRegister}
                      className="bg-gradient-to-r from-cyan-500 to-purple-600 hover:from-cyan-600 hover:to-purple-700 text-white px-6 py-2 rounded-lg text-sm font-medium transition-all duration-200 shadow-lg hover:shadow-cyan-500/50"
                    >
                      Sign up
                    </button>
                  </>
                )}
              </div>
            </div>

            {/* Mobile menu button */}
            <div className="md:hidden flex items-center">
              <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="inline-flex items-center justify-center p-2 rounded-lg text-gray-300 hover:text-cyan-400 hover:bg-purple-500/10 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-cyan-500 transition-all duration-200"
              >
                <span className="sr-only">Open main menu</span>
                <svg className={`${isMenuOpen ? 'hidden' : 'block'} h-6 w-6`} fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
                </svg>
                <svg className={`${isMenuOpen ? 'block' : 'hidden'} h-6 w-6`} fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>
        </div>

        {/* Mobile menu */}
        <div className={`${isMenuOpen ? 'block' : 'hidden'} md:hidden`}>
          <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
            <a href="#services" className="text-gray-700 hover:bg-gray-100 block px-3 py-2 rounded-md text-base font-medium">Services</a>
            <a href="#features" className="text-gray-700 hover:bg-gray-100 block px-3 py-2 rounded-md text-base font-medium">Features</a>
            <a href="#pricing" className="text-gray-700 hover:bg-gray-100 block px-3 py-2 rounded-md text-base font-medium">Pricing</a>
            <a href="#contact" className="text-gray-700 hover:bg-gray-100 block px-3 py-2 rounded-md text-base font-medium">Contact</a>
          </div>
          <div className="pt-4 pb-3 border-t border-gray-200">
            <div className="px-2 space-y-1">
              {user ? (
                <>
                  <button
                    onClick={handleLogout}
                    className="text-gray-700 hover:bg-gray-100 block px-3 py-2 rounded-md text-base font-medium w-full text-left"
                  >
                    Log out
                  </button>
                  <button
                    onClick={() => navigate('/dashboard')}
                    className="bg-indigo-600 text-white hover:bg-indigo-700 block px-3 py-2 rounded-md text-base font-medium w-full text-left"
                  >
                    Dashboard
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={handleLogin}
                    className="text-gray-700 hover:bg-gray-100 block px-3 py-2 rounded-md text-base font-medium w-full text-left"
                  >
                    Sign in
                  </button>
                  <button
                    onClick={handleRegister}
                    className="bg-indigo-600 text-white hover:bg-indigo-700 block px-3 py-2 rounded-md text-base font-medium w-full text-left"
                  >
                    Sign up
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="relative bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 overflow-hidden">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-purple-600 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-cyan-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24 lg:py-32">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            <div>
              <div className="mb-6">
                <span className="inline-block px-4 py-2 bg-purple-900/50 border border-purple-500/30 rounded-full text-sm font-semibold text-transparent bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text">
                  ✨ Next-Gen Document Intelligence
                </span>
              </div>
              <h1 className="text-5xl sm:text-6xl md:text-7xl font-extrabold tracking-tight leading-tight mb-6">
                <span className="block text-white">Intelligent</span>
                <span className="block bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">Document Analysis</span>
              </h1>
              <p className="mt-6 text-xl text-gray-300 max-w-3xl leading-relaxed">
                Extract insights from your documents with advanced AI. Ask questions, get instant answers, and uncover hidden patterns with our RAG-powered platform.
              </p>
              <div className="mt-10 flex flex-col sm:flex-row gap-4">
                <button
                  onClick={handleGetStarted}
                  className="px-8 py-4 bg-gradient-to-r from-cyan-500 to-purple-600 hover:from-cyan-600 hover:to-purple-700 text-white font-semibold rounded-xl transition-all duration-200 shadow-lg hover:shadow-cyan-500/50 transform hover:scale-105"
                >
                  Get Started Now
                </button>
                <a
                  href="#features"
                  className="px-8 py-4 border border-purple-500/50 hover:border-cyan-400/50 text-gray-200 hover:text-cyan-400 font-semibold rounded-xl transition-all duration-200 bg-purple-900/20 hover:bg-purple-900/40"
                >
                  Learn More
                </a>
              </div>
            </div>
            <div className="hidden md:flex justify-center items-center relative">
              <div className="absolute inset-0 bg-gradient-to-r from-cyan-500 to-purple-600 rounded-2xl blur-2xl opacity-30"></div>
              {/* <img
                className="relative h-auto w-full max-w-md rounded-2xl shadow-2xl"
                src="/hero-image.svg"
                alt="Document analysis illustration"
              /> */}
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <section id="features" className="py-20 bg-slate-900 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-extrabold text-white mb-4">
              Powerful Features
            </h2>
            <p className="text-gray-400 text-lg max-w-2xl mx-auto">
              Everything you need for intelligent document analysis
            </p>
          </div>
          
          <div className="mt-16">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {/* Feature 1 */}
              <div className="group bg-gradient-to-br from-purple-900/50 to-slate-800 p-8 rounded-2xl border border-purple-500/30 hover:border-cyan-400/50 transition-all duration-300 hover:shadow-lg hover:shadow-cyan-500/20">
                <div className="w-14 h-14 rounded-xl flex items-center justify-center bg-gradient-to-br from-cyan-500 to-purple-600 text-white mb-6 group-hover:scale-110 transition-transform duration-300 shadow-lg">
                  <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                  </svg>
                </div>
                <h3 className="text-xl font-bold text-white mb-3">Smart Upload</h3>
                <p className="text-gray-400 leading-relaxed">
                  Support for PDFs, Word, images, and more with intelligent preprocessing
                </p>
              </div>

              {/* Feature 2 */}
              <div className="group bg-gradient-to-br from-purple-900/50 to-slate-800 p-8 rounded-2xl border border-purple-500/30 hover:border-cyan-400/50 transition-all duration-300 hover:shadow-lg hover:shadow-cyan-500/20">
                <div className="w-14 h-14 rounded-xl flex items-center justify-center bg-gradient-to-br from-cyan-500 to-purple-600 text-white mb-6 group-hover:scale-110 transition-transform duration-300 shadow-lg">
                  <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                  </svg>
                </div>
                <h3 className="text-xl font-bold text-white mb-3">AI Conversations</h3>
                <p className="text-gray-400 leading-relaxed">
                  Ask questions naturally and get precise, context-aware answers instantly
                </p>
              </div>

              {/* Feature 3 */}
              <div className="group bg-gradient-to-br from-purple-900/50 to-slate-800 p-8 rounded-2xl border border-purple-500/30 hover:border-cyan-400/50 transition-all duration-300 hover:shadow-lg hover:shadow-cyan-500/20">
                <div className="w-14 h-14 rounded-xl flex items-center justify-center bg-gradient-to-br from-cyan-500 to-purple-600 text-white mb-6 group-hover:scale-110 transition-transform duration-300 shadow-lg">
                  <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                </div>
                <h3 className="text-xl font-bold text-white mb-3">Smart Analytics</h3>
                <p className="text-gray-400 leading-relaxed">
                  Extract insights, trends, and synthesize information across documents
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-20 bg-gradient-to-b from-slate-900 to-purple-900 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-extrabold text-white mb-4">
              Simple, Transparent Pricing
            </h2>
            <p className="text-gray-400 text-lg max-w-2xl mx-auto">
              Choose the plan that fits your needs
            </p>
          </div>
          
          <div className="mt-16 grid grid-cols-1 gap-y-12 md:grid-cols-3 md:gap-x-8">
            {/* Free Plan */}
            <div className="bg-gradient-to-br from-purple-900/50 to-slate-800 p-8 rounded-2xl border border-purple-500/30 hover:border-cyan-400/50 transition-all duration-300 hover:shadow-lg hover:shadow-cyan-500/20">
              <h3 className="text-2xl font-bold text-white">Starter</h3>
              <p className="mt-2 text-gray-400">Perfect for getting started</p>
              <p className="mt-6">
                <span className="text-5xl font-extrabold text-transparent bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text">$0</span>
                <span className="text-gray-400 font-medium">/month</span>
              </p>
              <ul className="mt-8 space-y-4">
                <li className="flex items-center text-gray-300">
                  <span className="w-5 h-5 bg-gradient-to-r from-cyan-500 to-purple-600 rounded-full mr-3"></span>
                  5 uploads/month
                </li>
                <li className="flex items-center text-gray-300">
                  <span className="w-5 h-5 bg-gradient-to-r from-cyan-500 to-purple-600 rounded-full mr-3"></span>
                  50 AI queries
                </li>
                <li className="flex items-center text-gray-300">
                  <span className="w-5 h-5 bg-gradient-to-r from-cyan-500 to-purple-600 rounded-full mr-3"></span>
                  Basic support
                </li>
              </ul>
              <button onClick={handleGetStarted} className="w-full mt-8 py-3 px-4 bg-purple-900 border border-purple-500/50 text-gray-200 rounded-lg hover:border-cyan-400 hover:text-cyan-400 transition-all duration-200">
              Start For Free
              </button>
            </div>
            
            {/* Pro Plan */}
            <div className="relative md:transform md:scale-105 bg-gradient-to-br from-cyan-900/50 to-purple-900/50 p-8 rounded-2xl border-2 border-gradient-to-r from-cyan-400 to-purple-400 border-cyan-400/50 hover:border-cyan-400 transition-all duration-300 hover:shadow-2xl hover:shadow-cyan-500/30 shadow-lg shadow-cyan-500/20">
              <div className="absolute -top-5 left-1/2 transform -translate-x-1/2">
                <span className="px-4 py-2 bg-gradient-to-r from-cyan-500 to-purple-600 text-white rounded-full text-xs font-bold shadow-lg">MOST POPULAR</span>
              </div>
              <h3 className="text-2xl font-bold text-white mt-2">Professional</h3>
              <p className="mt-2 text-gray-300">For individuals & teams</p>
              <p className="mt-6">
                <span className="text-5xl font-extrabold text-transparent bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text">$29</span>
                <span className="text-gray-300 font-medium">/month</span>
              </p>
              <ul className="mt-8 space-y-4">
                <li className="flex items-center text-gray-200">
                  <span className="w-5 h-5 bg-gradient-to-r from-cyan-500 to-purple-600 rounded-full mr-3"></span>
                  50 documents/month
                </li>
                <li className="flex items-center text-gray-200">
                  <span className="w-5 h-5 bg-gradient-to-r from-cyan-500 to-purple-600 rounded-full mr-3"></span>
                  Unlimited queries
                </li>
                <li className="flex items-center text-gray-200">
                  <span className="w-5 h-5 bg-gradient-to-r from-cyan-500 to-purple-600 rounded-full mr-3"></span>
                  All document types
                </li>
                <li className="flex items-center text-gray-200">
                  <span className="w-5 h-5 bg-gradient-to-r from-cyan-500 to-purple-600 rounded-full mr-3"></span>
                  90-day history
                </li>
              </ul>
              <button onClick={handleGetStarted} className="w-full mt-8 py-3 px-4 bg-gradient-to-r from-cyan-500 to-purple-600 hover:from-cyan-600 hover:to-purple-700 text-white font-semibold rounded-lg transition-all duration-200 shadow-lg hover:shadow-cyan-500/50">
                Start Free Trial
              </button>
            </div>
            
            {/* Enterprise Plan */}
            <div className="bg-gradient-to-br from-purple-900/50 to-slate-800 p-8 rounded-2xl border border-purple-500/30 hover:border-cyan-400/50 transition-all duration-300 hover:shadow-lg hover:shadow-cyan-500/20">
              <h3 className="text-2xl font-bold text-white">Enterprise</h3>
              <p className="mt-2 text-gray-400">For organizations</p>
              <p className="mt-6">
                <span className="text-5xl font-extrabold text-transparent bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text">$299</span>
                <span className="text-gray-400 font-medium">/month</span>
              </p>
              <ul className="mt-8 space-y-4">
                <li className="flex items-center text-gray-300">
                  <span className="w-5 h-5 bg-gradient-to-r from-cyan-500 to-purple-600 rounded-full mr-3"></span>
                  Unlimited uploads
                </li>
                <li className="flex items-center text-gray-300">
                  <span className="w-5 h-5 bg-gradient-to-r from-cyan-500 to-purple-600 rounded-full mr-3"></span>
                  Unlimited queries
                </li>
                <li className="flex items-center text-gray-300">
                  <span className="w-5 h-5 bg-gradient-to-r from-cyan-500 to-purple-600 rounded-full mr-3"></span>
                  Advanced API
                </li>
                <li className="flex items-center text-gray-300">
                  <span className="w-5 h-5 bg-gradient-to-r from-cyan-500 to-purple-600 rounded-full mr-3"></span>
                  1-year history
                </li>
                <li className="flex items-center text-gray-300">
                  <span className="w-5 h-5 bg-gradient-to-r from-cyan-500 to-purple-600 rounded-full mr-3"></span>
                  Dedicated support
                </li>
              </ul>
              <button onClick={handleGetStarted} className="w-full mt-8 py-3 px-4 bg-purple-900 border border-purple-500/50 text-gray-200 rounded-lg hover:border-cyan-400 hover:text-cyan-400 transition-all duration-200">
                Contact Sales
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="py-20 bg-slate-900 relative overflow-hidden">
        {/* Gradient orbs in background */}
        <div className="absolute top-10 right-10 w-96 h-96 bg-purple-600/20 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-cyan-600/10 rounded-full blur-3xl"></div>
        
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-extrabold text-white mb-4">
              Get in Touch
            </h2>
            <p className="text-gray-400 text-lg">
              Have questions? We're here to help.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
            {/* Contact Info Cards (interactive) */}
            <div className="bg-gradient-to-br from-purple-900/50 to-slate-800 p-8 rounded-2xl border border-purple-500/30 hover:border-cyan-400/50 transition-all duration-300 hover:shadow-lg hover:shadow-cyan-500/20 text-center group">
              <div className="w-14 h-14 rounded-xl flex items-center justify-center bg-gradient-to-br from-cyan-500 to-purple-600 text-white mx-auto mb-4 group-hover:scale-110 transition-transform duration-300 shadow-lg">
                <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-white mb-2">Email</h3>
              <p className="text-gray-300">
                <button onClick={() => handleEmailClick(contactEmail)} className="text-cyan-400 hover:underline">{contactEmail}</button>
              </p>
              <div className="mt-4 flex items-center justify-center space-x-3">
                <button onClick={() => handleEmailClick(contactEmail)} className="px-3 py-2 bg-cyan-500/10 border border-cyan-500/20 text-cyan-300 rounded-md hover:bg-cyan-500/15 transition">Email</button>
                <button onClick={() => copyToClipboard(contactEmail)} className="px-3 py-2 bg-purple-500/10 border border-purple-500/20 text-gray-300 rounded-md hover:bg-purple-500/15 transition">Copy</button>
              </div>
            </div>

            <div className="bg-gradient-to-br from-purple-900/50 to-slate-800 p-8 rounded-2xl border border-purple-500/30 hover:border-cyan-400/50 transition-all duration-300 hover:shadow-lg hover:shadow-cyan-500/20 text-center group">
              <div className="w-14 h-14 rounded-xl flex items-center justify-center bg-gradient-to-br from-cyan-500 to-purple-600 text-white mx-auto mb-4 group-hover:scale-110 transition-transform duration-300 shadow-lg">
                <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-white mb-2">Phone</h3>
              <p className="text-gray-300">
                <button onClick={() => handlePhoneClick(contactPhone)} className="text-cyan-400 hover:underline">{contactPhone}</button>
              </p>
              <div className="mt-4 flex items-center justify-center space-x-3">
                <button onClick={() => handlePhoneClick(contactPhone)} className="px-3 py-2 bg-cyan-500/10 border border-cyan-500/20 text-cyan-300 rounded-md hover:bg-cyan-500/15 transition">Call</button>
                <button onClick={() => copyToClipboard(contactPhone)} className="px-3 py-2 bg-purple-500/10 border border-purple-500/20 text-gray-300 rounded-md hover:bg-purple-500/15 transition">Copy</button>
              </div>
            </div>

            <div className="bg-gradient-to-br from-purple-900/50 to-slate-800 p-8 rounded-2xl border border-purple-500/30 hover:border-cyan-400/50 transition-all duration-300 hover:shadow-lg hover:shadow-cyan-500/20 text-center group">
              <div className="w-14 h-14 rounded-xl flex items-center justify-center bg-gradient-to-br from-cyan-500 to-purple-600 text-white mx-auto mb-4 group-hover:scale-110 transition-transform duration-300 shadow-lg">
                <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-white mb-2">Address</h3>
              <p className="text-gray-300">
                <button onClick={() => handleAddressClick(contactAddress)} className="text-cyan-400 hover:underline">{contactAddress}</button>
              </p>
              <div className="mt-4 flex items-center justify-center space-x-3">
                <button onClick={() => handleAddressClick(contactAddress)} className="px-3 py-2 bg-cyan-500/10 border border-cyan-500/20 text-cyan-300 rounded-md hover:bg-cyan-500/15 transition">View</button>
                <button onClick={() => copyToClipboard(contactAddress)} className="px-3 py-2 bg-purple-500/10 border border-purple-500/20 text-gray-300 rounded-md hover:bg-purple-500/15 transition">Copy</button>
              </div>
            </div>
          </div>
          
          {/* Contact Form */}
          <div className="bg-gradient-to-br from-purple-900/40 to-slate-800/40 p-10 rounded-2xl border border-purple-500/30 backdrop-blur-sm">
            <form onSubmit={handleContactSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="name" className="block text-sm font-medium text-gray-200 mb-2">
                    Name
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    placeholder="Your name"
                    className="w-full px-4 py-3 bg-slate-700/50 border border-purple-500/30 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-500/20 transition-all duration-200"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-gray-200 mb-2">
                    Email
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    placeholder="your@email.com"
                    className="w-full px-4 py-3 bg-slate-700/50 border border-purple-500/30 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-500/20 transition-all duration-200"
                    required
                  />
                </div>
              </div>
              <div>
                <label htmlFor="subject" className="block text-sm font-medium text-gray-200 mb-2">
                  Subject
                </label>
                <input
                  type="text"
                  id="subject"
                  name="subject"
                  placeholder="How can we help?"
                  className="w-full px-4 py-3 bg-slate-700/50 border border-purple-500/30 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-500/20 transition-all duration-200"
                  required
                />
              </div>
              <div>
                <label htmlFor="message" className="block text-sm font-medium text-gray-200 mb-2">
                  Message
                </label>
                <textarea
                  id="message"
                  name="message"
                  rows={5}
                  placeholder="Tell us more about your inquiry..."
                  className="w-full px-4 py-3 bg-slate-700/50 border border-purple-500/30 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-500/20 transition-all duration-200 resize-none"
                  required
                ></textarea>

                <div className="mt-4 flex items-center space-x-3">
                  <input
                    id="send_copy"
                    name="send_copy"
                    type="checkbox"
                    className="h-4 w-4 text-cyan-500 bg-slate-700 border-purple-500/30 rounded focus:ring-cyan-400"
                  />
                  <label htmlFor="send_copy" className="text-sm text-gray-300">
                    Send me a copy of this message
                  </label>
                </div>
              </div>
              <button
                type="submit"
                className="w-full py-3 px-6 bg-gradient-to-r from-cyan-500 to-purple-600 hover:from-cyan-600 hover:to-purple-700 text-white font-semibold rounded-lg transition-all duration-200 shadow-lg hover:shadow-cyan-500/50"
              >
                Send Message
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-950 border-t border-purple-500/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
            {/* Brand */}
            <div>
              <h3 className="text-2xl font-bold bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">Precise AI</h3>
              <p className="mt-4 text-gray-400 text-sm leading-relaxed">
                Intelligent document analysis with conversational AI. Transform your documents into insights with precision.
              </p>
              <div className="flex space-x-4 mt-6">
                <a href="#" className="w-10 h-10 rounded-lg bg-purple-500/10 border border-purple-500/30 hover:border-cyan-400/50 hover:bg-cyan-500/10 flex items-center justify-center text-gray-400 hover:text-cyan-400 transition-all duration-200">
                  <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24"><path d="M8.29 20.251c7.547 0 11.675-6.253 11.675-11.675 0-.178 0-.355-.012-.53A8.348 8.348 0 0022 5.92a8.19 8.19 0 01-2.357.646 4.118 4.118 0 001.804-2.27 8.224 8.224 0 01-2.605.996 4.107 4.107 0 00-6.993 3.743 11.65 11.65 0 01-8.457-4.287 4.106 4.106 0 001.27 5.477A4.072 4.072 0 012.8 9.713v.052a4.105 4.105 0 003.292 4.022 4.095 4.095 0 01-1.853.07 4.108 4.108 0 003.834 2.85A8.233 8.233 0 012 18.407a11.616 11.616 0 006.29 1.84" /></svg>
                </a>
                <a href="#" className="w-10 h-10 rounded-lg bg-purple-500/10 border border-purple-500/30 hover:border-cyan-400/50 hover:bg-cyan-500/10 flex items-center justify-center text-gray-400 hover:text-cyan-400 transition-all duration-200">
                  <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24"><path fillRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" clipRule="evenodd" /></svg>
                </a>
                <a href="#" className="w-10 h-10 rounded-lg bg-purple-500/10 border border-purple-500/30 hover:border-cyan-400/50 hover:bg-cyan-500/10 flex items-center justify-center text-gray-400 hover:text-cyan-400 transition-all duration-200">
                  <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24"><path fillRule="evenodd" d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" clipRule="evenodd" /></svg>
                </a>
              </div>
            </div>
            
            {/* Solutions */}
            <div>
              <h3 className="text-sm font-medium uppercase tracking-widest text-gray-300">Solutions</h3>
              <ul className="mt-6 space-y-3">
                <li><a href="#" className="text-gray-400 hover:text-cyan-400 text-sm transition-colors duration-200">Document Analysis</a></li>
                <li><a href="#" className="text-gray-400 hover:text-cyan-400 text-sm transition-colors duration-200">AI Assistant</a></li>
                <li><a href="#" className="text-gray-400 hover:text-cyan-400 text-sm transition-colors duration-200">Data Extraction</a></li>
                <li><a href="#" className="text-gray-400 hover:text-cyan-400 text-sm transition-colors duration-200">PII Masking</a></li>
              </ul>
            </div>
            
            {/* Resources */}
            <div>
              <h3 className="text-sm font-medium uppercase tracking-widest text-gray-300">Resources</h3>
              <ul className="mt-6 space-y-3">
                <li><a href="#" className="text-gray-400 hover:text-cyan-400 text-sm transition-colors duration-200">Documentation</a></li>
                <li><a href="#" className="text-gray-400 hover:text-cyan-400 text-sm transition-colors duration-200">Blog</a></li>
                <li><a href="#" className="text-gray-400 hover:text-cyan-400 text-sm transition-colors duration-200">API Docs</a></li>
                <li><a href="#" className="text-gray-400 hover:text-cyan-400 text-sm transition-colors duration-200">Support</a></li>
              </ul>
            </div>
            
            {/* Legal */}
            <div>
              <h3 className="text-sm font-medium uppercase tracking-widest text-gray-300">Legal</h3>
              <ul className="mt-6 space-y-3">
                <li><a href="#" className="text-gray-400 hover:text-cyan-400 text-sm transition-colors duration-200">Privacy Policy</a></li>
                <li><a href="#" className="text-gray-400 hover:text-cyan-400 text-sm transition-colors duration-200">Terms of Service</a></li>
                <li><a href="#" className="text-gray-400 hover:text-cyan-400 text-sm transition-colors duration-200">Security</a></li>
                <li><a href="#" className="text-gray-400 hover:text-cyan-400 text-sm transition-colors duration-200">Cookie Policy</a></li>
              </ul>
            </div>
          </div>
          
          {/* Bottom Bar */}
          <div className="border-t border-purple-500/10 pt-8 flex flex-col md:flex-row justify-between items-center">
            <div className="text-gray-500 text-sm">
              © 2025 Precise AI. All rights reserved.
            </div>
            <div className="flex items-center space-x-2 mt-4 md:mt-0">
              <span className="text-gray-600 text-sm">Made with</span>
              <svg className="h-4 w-4 text-cyan-400" fill="currentColor" viewBox="0 0 24 24"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
              <span className="text-gray-600 text-sm">by Ayush AI</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}

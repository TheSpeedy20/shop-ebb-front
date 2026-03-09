import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, ShoppingBag, Globe, ChevronDown, User, Heart, LogOut } from 'lucide-react';
import useStore from '../store/useStore';
import { translations } from '../i18n/translations';
import AuthModal from './AuthModal';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [shopDropdown, setShopDropdown] = useState(false);
  const [userDropdown, setUserDropdown] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState('login');
  const location = useLocation();
  const { language, setLanguage, getCartCount, isAuthenticated, user, logout, initAuth, wishlist, siteSettings } = useStore();
  const t = translations[language];
  const cartCount = getCartCount();

  useEffect(() => {
    initAuth();
  }, []);

  const categories = [
    { key: 'sweaters', path: '/shop/sweaters' },
    { key: 'hoodies', path: '/shop/hoodies' },
    { key: 'tshirts', path: '/shop/tshirts' },
    { key: 'jackets', path: '/shop/jackets' },
  ];

  const isActive = (path) => location.pathname === path;

  const openAuth = (mode) => {
    setAuthMode(mode);
    setShowAuthModal(true);
  };

  return (
    <>
      <nav className="bg-white shadow-md sticky top-0 z-50 print:hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            {/* Logo */}
            <div className="flex items-center">
              <Link to="/" className="flex items-center space-x-2">
                {siteSettings?.logo_url ? (
                  <img 
                    src={siteSettings.logo_url} 
                    alt={siteSettings.shop_name || 'EBB-SHOP'}
                    style={{ 
                      width: siteSettings.logo_width || 40, 
                      height: siteSettings.logo_height || 40 
                    }}
                    className="object-contain"
                  />
                ) : (
                  <div className="w-10 h-10 bg-gradient-to-br from-amber-700 to-amber-900 rounded-full flex items-center justify-center">
                    <span className="text-white font-bold text-lg">🐴</span>
                  </div>
                )}
                <span className="text-xl font-bold text-amber-900">{siteSettings?.shop_name || 'EBB-SHOP'}</span>
              </Link>
            </div>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center space-x-6">
              <Link
                to="/"
                className={`text-sm font-medium transition-colors ${
                  isActive('/') ? 'text-amber-700' : 'text-gray-700 hover:text-amber-700'
                }`}
              >
                {t.nav.home}
              </Link>

              {/* Shop Dropdown */}
              <div
                className="relative group"
                onMouseEnter={() => setShopDropdown(true)}
                onMouseLeave={() => setShopDropdown(false)}
              >
                <button
                  className={`flex items-center text-sm font-medium transition-colors py-4 ${
                    location.pathname.includes('/shop') ? 'text-amber-700' : 'text-gray-700 hover:text-amber-700'
                  }`}
                >
                  {t.nav.shop}
                  <ChevronDown className={`w-4 h-4 ml-1 transition-transform ${shopDropdown ? 'rotate-180' : ''}`} />
                </button>
                {shopDropdown && (
                  <div className="absolute top-full left-0 w-48 bg-white shadow-lg rounded-md py-2 border border-gray-100">
                    {/* Invisible bridge to prevent gap issues */}
                    <div className="absolute -top-2 left-0 right-0 h-2" />
                    <Link
                      to="/shop"
                      onClick={() => setShopDropdown(false)}
                      className="block px-4 py-2 text-sm text-gray-700 hover:bg-amber-50 hover:text-amber-700"
                    >
                      {t.products.allProducts}
                    </Link>
                    {categories.map((cat) => (
                      <Link
                        key={cat.key}
                        to={cat.path}
                        onClick={() => setShopDropdown(false)}
                        className="block px-4 py-2 text-sm text-gray-700 hover:bg-amber-50 hover:text-amber-700"
                      >
                        {t.nav[cat.key]}
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              <Link
                to="/about"
                className={`text-sm font-medium transition-colors ${
                  isActive('/about') ? 'text-amber-700' : 'text-gray-700 hover:text-amber-700'
                }`}
              >
                {t.nav.about}
              </Link>

              <Link
                to="/contact"
                className={`text-sm font-medium transition-colors ${
                  isActive('/contact') ? 'text-amber-700' : 'text-gray-700 hover:text-amber-700'
                }`}
              >
                {t.nav.contact}
              </Link>

              <Link
                to="/size-guide"
                className={`text-sm font-medium transition-colors ${
                  isActive('/size-guide') ? 'text-amber-700' : 'text-gray-700 hover:text-amber-700'
                }`}
              >
                {t.nav.sizeGuide}
              </Link>
            </div>

            {/* Right side */}
            <div className="flex items-center space-x-4">
              {/* Language Switcher */}
              <button
                onClick={() => setLanguage(language === 'fr' ? 'nl' : 'fr')}
                className="flex items-center space-x-1 text-sm text-gray-600 hover:text-amber-700"
              >
                <Globe className="w-4 h-4" />
                <span className="uppercase font-medium">{language}</span>
              </button>

              {/* User Menu */}
              {isAuthenticated ? (
                <div
                  className="relative"
                  onMouseEnter={() => setUserDropdown(true)}
                  onMouseLeave={() => setUserDropdown(false)}
                >
                  <button className="flex items-center gap-2 text-gray-600 hover:text-amber-700">
                    <div className="w-8 h-8 bg-amber-100 rounded-full flex items-center justify-center">
                      <User className="w-4 h-4 text-amber-700" />
                    </div>
                    <span className="hidden lg:block text-sm font-medium">
                      {user?.first_name}
                    </span>
                    <ChevronDown className="w-4 h-4" />
                  </button>
                  {userDropdown && (
                    <div className="absolute top-full right-0 w-48 bg-white shadow-lg rounded-md py-2 mt-1">
                      <Link
                        to="/account"
                        className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-amber-50 hover:text-amber-700"
                      >
                        <User className="w-4 h-4" />
                        {t.account.title}
                      </Link>
                      <Link
                        to="/account"
                        onClick={() => {}}
                        className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-amber-50 hover:text-amber-700"
                      >
                        <Heart className="w-4 h-4" />
                        {t.account.wishlist}
                        {wishlist.length > 0 && (
                          <span className="ml-auto bg-amber-100 text-amber-700 text-xs px-2 py-0.5 rounded-full">
                            {wishlist.length}
                          </span>
                        )}
                      </Link>
                      <hr className="my-2" />
                      <Link
                        to="/admin"
                        className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-amber-50 hover:text-amber-700"
                      >
                        {t.nav.admin}
                      </Link>
                      <hr className="my-2" />
                      <button
                        onClick={() => {
                          logout();
                          setUserDropdown(false);
                        }}
                        className="flex items-center gap-2 w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                      >
                        <LogOut className="w-4 h-4" />
                        {t.auth.logout}
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => openAuth('login')}
                    className="text-sm text-gray-600 hover:text-amber-700"
                  >
                    {t.auth.login}
                  </button>
                  <span className="text-gray-300">|</span>
                  <button
                    onClick={() => openAuth('register')}
                    className="text-sm text-amber-700 hover:text-amber-800 font-medium"
                  >
                    {t.auth.register}
                  </button>
                </div>
              )}

              {/* Cart */}
              <Link
                to="/cart"
                className="relative text-gray-600 hover:text-amber-700"
              >
                <ShoppingBag className="w-6 h-6" />
                {cartCount > 0 && (
                  <span className="absolute -top-2 -right-2 bg-amber-700 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center">
                    {cartCount}
                  </span>
                )}
              </Link>

              {/* Mobile menu button */}
              <button
                onClick={() => setIsOpen(!isOpen)}
                className="md:hidden text-gray-600 hover:text-amber-700"
              >
                {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isOpen && (
          <div className="md:hidden bg-white border-t">
            <div className="px-4 py-3 space-y-2">
              <Link
                to="/"
                onClick={() => setIsOpen(false)}
                className="block py-2 text-gray-700 hover:text-amber-700"
              >
                {t.nav.home}
              </Link>
              <Link
                to="/shop"
                onClick={() => setIsOpen(false)}
                className="block py-2 text-gray-700 hover:text-amber-700"
              >
                {t.nav.shop}
              </Link>
              {categories.map((cat) => (
                <Link
                  key={cat.key}
                  to={cat.path}
                  onClick={() => setIsOpen(false)}
                  className="block py-2 pl-4 text-sm text-gray-600 hover:text-amber-700"
                >
                  {t.nav[cat.key]}
                </Link>
              ))}
              <Link
                to="/about"
                onClick={() => setIsOpen(false)}
                className="block py-2 text-gray-700 hover:text-amber-700"
              >
                {t.nav.about}
              </Link>
              <Link
                to="/contact"
                onClick={() => setIsOpen(false)}
                className="block py-2 text-gray-700 hover:text-amber-700"
              >
                {t.nav.contact}
              </Link>
              <Link
                to="/size-guide"
                onClick={() => setIsOpen(false)}
                className="block py-2 text-gray-700 hover:text-amber-700"
              >
                {t.nav.sizeGuide}
              </Link>
              {isAuthenticated ? (
                <>
                  <Link
                    to="/account"
                    onClick={() => setIsOpen(false)}
                    className="block py-2 text-gray-700 hover:text-amber-700"
                  >
                    {t.account.title}
                  </Link>
                  <button
                    onClick={() => {
                      logout();
                      setIsOpen(false);
                    }}
                    className="block py-2 text-red-600"
                  >
                    {t.auth.logout}
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={() => {
                      setIsOpen(false);
                      openAuth('login');
                    }}
                    className="block py-2 text-gray-700"
                  >
                    {t.auth.login}
                  </button>
                  <button
                    onClick={() => {
                      setIsOpen(false);
                      openAuth('register');
                    }}
                    className="block py-2 text-amber-700"
                  >
                    {t.auth.register}
                  </button>
                </>
              )}
              <Link
                to="/admin"
                onClick={() => setIsOpen(false)}
                className="block py-2 text-gray-700 hover:text-amber-700"
              >
                {t.nav.admin}
              </Link>
            </div>
          </div>
        )}
      </nav>

      {/* Auth Modal */}
      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        initialMode={authMode}
      />
    </>
  );
};

export default Navbar;

import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { Input } from '../components/ui/input';
import { Button } from '../components/ui/button';
import { Search, Plus, Pencil, Trash2, Package, MapPin, LogOut, X } from 'lucide-react';
import { toast } from 'sonner';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const HomePage = () => {
  const { t, language, toggleLanguage } = useLanguage();
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const searchProducts = useCallback(async (query) => {
    if (!query.trim()) {
      setProducts([]);
      setHasSearched(false);
      return;
    }

    setLoading(true);
    setHasSearched(true);
    try {
      const response = await axios.get(`${API}/products/search/${encodeURIComponent(query)}`);
      setProducts(response.data);
    } catch (error) {
      toast.error(t('common.error'));
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    const timer = setTimeout(() => {
      searchProducts(searchQuery);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery, searchProducts]);

  const handleDelete = async (productId) => {
    if (!window.confirm(t('delete.confirm'))) return;

    try {
      await axios.delete(`${API}/products/${productId}`);
      setProducts(products.filter(p => p.id !== productId));
      toast.success(t('delete.success'));
    } catch (error) {
      toast.error(t('delete.error'));
    }
  };

  const groupedProducts = products.reduce((acc, product) => {
    if (!acc[product.product_code]) {
      acc[product.product_code] = [];
    }
    acc[product.product_code].push(product);
    return acc;
  }, {});

  const formatSide = (side) => {
    if (side === 'left') return t('home.left');
    return t('home.right');
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50 shadow-sm">
        <div className="max-w-md mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-black text-blue-600 tracking-tight">
              {t('appName')}
            </h1>
            <div className="flex items-center gap-2">
              <button
                onClick={toggleLanguage}
                className="px-3 py-2 bg-slate-100 rounded-lg text-sm font-bold text-slate-700 hover:bg-slate-200 transition-all"
                data-testid="language-toggle-header"
              >
                {language === 'tr' ? '🇹🇷' : '🇷🇺'}
              </button>
              <button
                onClick={logout}
                className="p-2 bg-slate-100 rounded-lg text-slate-700 hover:bg-red-100 hover:text-red-600 transition-all"
                data-testid="logout-button"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-md mx-auto px-4 py-6">
        {/* Search Bar */}
        <div className="relative mb-6">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <Input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t('home.searchPlaceholder')}
            className="h-14 pl-12 pr-12 text-lg font-mono font-medium bg-white border-2 border-slate-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 rounded-xl"
            data-testid="search-input"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              data-testid="clear-search"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Add Product Button */}
        <Button
          onClick={() => navigate('/add')}
          className="w-full h-14 mb-6 text-lg font-bold bg-blue-600 text-white hover:bg-blue-700 rounded-xl shadow-[0_4px_0_0_#1e40af] active:shadow-none active:translate-y-[4px] transition-all flex items-center justify-center gap-3"
          data-testid="add-product-button"
        >
          <Plus className="w-6 h-6" />
          {t('home.addProduct')}
        </Button>

        {/* Results */}
        {loading ? (
          <div className="text-center py-12 text-slate-500 font-medium">
            {t('common.loading')}
          </div>
        ) : !hasSearched ? (
          <div className="text-center py-12">
            <Package className="w-16 h-16 mx-auto text-slate-300 mb-4" />
            <p className="text-slate-500 font-medium">{t('home.searchHint')}</p>
          </div>
        ) : Object.keys(groupedProducts).length === 0 ? (
          <div className="text-center py-12">
            <Package className="w-16 h-16 mx-auto text-slate-300 mb-4" />
            <p className="text-slate-500 font-medium">{t('home.noResults')}</p>
          </div>
        ) : (
          <div className="space-y-4">
            {Object.entries(groupedProducts).map(([code, locations]) => (
              <div 
                key={code} 
                className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden"
                data-testid={`product-card-${code}`}
              >
                {/* Product Header */}
                <div className="bg-slate-50 px-5 py-4 border-b border-slate-200">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                        <Package className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <h3 className="text-xl font-mono font-bold text-slate-900">{code}</h3>
                        <p className="text-sm text-slate-500">
                          {locations.length} {t('home.locations')}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Locations List */}
                <div className="divide-y divide-slate-100">
                  {locations.map((location) => (
                    <div 
                      key={location.id} 
                      className="px-5 py-4 flex items-center justify-between hover:bg-slate-50 transition-colors"
                      data-testid={`location-item-${location.id}`}
                    >
                      <div className="flex items-center gap-3">
                        <MapPin className="w-5 h-5 text-orange-500" />
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="inline-flex items-center px-3 py-1.5 bg-slate-100 text-slate-700 rounded-lg font-mono text-sm font-bold border border-slate-200">
                            {location.row}/{location.shelf}
                          </span>
                          <span className={`inline-flex items-center px-3 py-1.5 rounded-lg text-sm font-bold ${
                            location.side === 'left' 
                              ? 'bg-blue-100 text-blue-700 border border-blue-200' 
                              : 'bg-orange-100 text-orange-700 border border-orange-200'
                          }`}>
                            {formatSide(location.side)}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => navigate(`/edit/${location.id}`)}
                          className="p-2 bg-slate-100 rounded-lg text-slate-600 hover:bg-blue-100 hover:text-blue-600 transition-all"
                          data-testid={`edit-button-${location.id}`}
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(location.id)}
                          className="p-2 bg-slate-100 rounded-lg text-slate-600 hover:bg-red-100 hover:text-red-600 transition-all"
                          data-testid={`delete-button-${location.id}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default HomePage;

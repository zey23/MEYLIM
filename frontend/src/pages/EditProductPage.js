import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { Input } from '../components/ui/input';
import { Button } from '../components/ui/button';
import { ArrowLeft, Package, Save } from 'lucide-react';
import { toast } from 'sonner';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const EditProductPage = () => {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const { id } = useParams();
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [formData, setFormData] = useState({
    product_code: '',
    row: '',
    shelf: '',
    side: 'left'
  });

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const response = await axios.get(`${API}/products`);
        const product = response.data.find(p => p.id === id);
        if (product) {
          setFormData({
            product_code: product.product_code,
            row: product.row.toString(),
            shelf: product.shelf.toString(),
            side: product.side
          });
        } else {
          toast.error(t('common.error'));
          navigate('/');
        }
      } catch (error) {
        toast.error(t('common.error'));
        navigate('/');
      } finally {
        setFetching(false);
      }
    };
    fetchProduct();
  }, [id, navigate, t]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.product_code || !formData.row || !formData.shelf) {
      toast.error(t('common.error'));
      return;
    }

    setLoading(true);
    try {
      await axios.put(`${API}/products/${id}`, {
        product_code: formData.product_code,
        row: parseInt(formData.row),
        shelf: parseInt(formData.shelf),
        side: formData.side
      });
      toast.success(t('edit.success'));
      navigate('/');
    } catch (error) {
      toast.error(t('edit.error'));
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <p className="text-slate-500 font-medium">{t('common.loading')}</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50 shadow-sm">
        <div className="max-w-md mx-auto px-4 py-3">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate('/')}
              className="p-2 bg-slate-100 rounded-lg text-slate-700 hover:bg-slate-200 transition-all"
              data-testid="back-button"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h1 className="text-xl font-bold text-slate-900">
              {t('edit.title')}
            </h1>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-md mx-auto px-4 py-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Product Code */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
            <label className="block text-sm font-bold text-slate-700 mb-3">
              {t('add.productCode')}
            </label>
            <div className="relative">
              <Package className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <Input
                type="text"
                value={formData.product_code}
                onChange={(e) => setFormData({ ...formData, product_code: e.target.value })}
                placeholder="2344"
                className="h-14 pl-12 text-xl font-mono font-bold bg-white border-2 border-slate-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 rounded-xl"
                data-testid="product-code-input"
              />
            </div>
          </div>

          {/* Location */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
            <label className="block text-sm font-bold text-slate-700 mb-3">
              {t('add.row')} / {t('add.shelf')}
            </label>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Input
                  type="number"
                  min="1"
                  value={formData.row}
                  onChange={(e) => setFormData({ ...formData, row: e.target.value })}
                  placeholder={t('add.row')}
                  className="h-14 text-center text-xl font-mono font-bold bg-white border-2 border-slate-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 rounded-xl"
                  data-testid="row-input"
                />
              </div>
              <div>
                <Input
                  type="number"
                  min="1"
                  value={formData.shelf}
                  onChange={(e) => setFormData({ ...formData, shelf: e.target.value })}
                  placeholder={t('add.shelf')}
                  className="h-14 text-center text-xl font-mono font-bold bg-white border-2 border-slate-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 rounded-xl"
                  data-testid="shelf-input"
                />
              </div>
            </div>
          </div>

          {/* Side */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
            <label className="block text-sm font-bold text-slate-700 mb-3">
              {t('add.side')}
            </label>
            <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => setFormData({ ...formData, side: 'left' })}
                className={`h-14 rounded-xl font-bold text-lg transition-all ${
                  formData.side === 'left'
                    ? 'bg-blue-600 text-white shadow-[0_4px_0_0_#1e40af]'
                    : 'bg-slate-100 text-slate-600 border-2 border-slate-200 hover:border-slate-300'
                }`}
                data-testid="side-left-button"
              >
                ← {t('add.left')}
              </button>
              <button
                type="button"
                onClick={() => setFormData({ ...formData, side: 'right' })}
                className={`h-14 rounded-xl font-bold text-lg transition-all ${
                  formData.side === 'right'
                    ? 'bg-orange-500 text-white shadow-[0_4px_0_0_#c2410c]'
                    : 'bg-slate-100 text-slate-600 border-2 border-slate-200 hover:border-slate-300'
                }`}
                data-testid="side-right-button"
              >
                {t('add.right')} →
              </button>
            </div>
          </div>

          {/* Buttons */}
          <div className="flex gap-4">
            <Button
              type="button"
              onClick={() => navigate('/')}
              className="flex-1 h-14 text-lg font-bold bg-white text-slate-700 border-2 border-slate-200 hover:border-slate-300 rounded-xl shadow-[0_4px_0_0_#e2e8f0] active:shadow-none active:translate-y-[4px] transition-all"
              data-testid="cancel-button"
            >
              {t('add.cancel')}
            </Button>
            <Button
              type="submit"
              disabled={loading || !formData.product_code || !formData.row || !formData.shelf}
              className="flex-1 h-14 text-lg font-bold bg-blue-600 text-white hover:bg-blue-700 rounded-xl shadow-[0_4px_0_0_#1e40af] active:shadow-none active:translate-y-[4px] transition-all disabled:opacity-50 flex items-center justify-center gap-2"
              data-testid="update-button"
            >
              <Save className="w-5 h-5" />
              {loading ? t('common.loading') : t('edit.submit')}
            </Button>
          </div>
        </form>
      </main>
    </div>
  );
};

export default EditProductPage;

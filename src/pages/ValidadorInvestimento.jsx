import React, { useState, useEffect } from 'react';
import { validadorService } from '@/services/validadorService';
import { Button } from '@/components/ui/button';
import { Loader2, Upload, BookOpen, MessageCircle, Save, ChevronDown, ChevronUp, CheckCircle, AlertTriangle, XCircle, Info } from 'lucide-react';
import DashboardLayout from '@/components/DashboardLayout';
import { Helmet } from 'react-helmet';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { cn } from '@/lib/utils';

export default function ValidadorInvestimento() {
  const [activeTab, setActiveTab] = useState('classification');
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showUploadForm, setShowUploadForm] = useState(false);
  const [validations, setValidations] = useState([]);
  const [faq, setFaq] = useState([]);
  const [glossary, setGlossary] = useState([]);
  const [expandedFAQ, setExpandedFAQ] = useState(null);
  const [expandedGlossary, setExpandedGlossary] = useState(null);

  // Form state
  const [formData, setFormData] = useState({
    productName: '',
    offeredBy: '',
    promisedReturn: '',
    termMonths: '',
    minimumValue: '',
    userQuestion: '',
    documents: []
  });

  const { user } = useAuth();
  // Using the hardcoded ID as fallback per user instructions to match sample data
  const userId = user?.id || '550e8400-e29b-41d4-a716-446655440000';

  useEffect(() => {
    loadData();
  }, [userId]);

  const loadData = async () => {
    try {
      setLoading(true);
      console.log('[ValidadorPage] Loading data...');

      const [prods, userVals, faqData, glossaryData] = await Promise.all([
        validadorService.getAllProducts(),
        validadorService.getUserValidations(userId),
        validadorService.getFAQ(),
        validadorService.getGlossary()
      ]);

      setProducts(prods);
      setValidations(userVals);
      setFaq(faqData);
      setGlossary(glossaryData);

      console.log('[ValidadorPage] Data loaded');
    } catch (error) {
      console.error('[ValidadorPage] Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitValidation = async (e) => {
    e.preventDefault();

    try {
      const validation = await validadorService.createValidation(userId, formData);
      setValidations([validation, ...validations]);
      setFormData({
        productName: '',
        offeredBy: '',
        promisedReturn: '',
        termMonths: '',
        minimumValue: '',
        userQuestion: '',
        documents: []
      });
      setShowUploadForm(false);
      setActiveTab('recent');
    } catch (error) {
      console.error('[ValidadorPage] Error:', error);
    }
  };

  const groupedProducts = {
    1: products.filter(p => p.level === 1),
    2: products.filter(p => p.level === 2),
    3: products.filter(p => p.level === 3),
    4: products.filter(p => p.level === 4),
    5: products.filter(p => p.level === 5)
  };

  // Helper to render loading state
  const renderLoading = () => (
    <div className="flex items-center justify-center h-96">
      <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
    </div>
  );

  return (
    <DashboardLayout>
      <Helmet>
        <title>Validador de Investimento - BKZ Capital Hub</title>
      </Helmet>

      <div className="space-y-6">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-cyan-600 rounded-lg p-8 text-white">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold mb-2">✔️ Validador de Investimento</h1>
              <p className="text-blue-100 max-w-2xl">
                Avalie o risco de um investimento antes de decidir. Nota de risco de 0 a 10.
              </p>
            </div>
            <Button
              onClick={() => setShowUploadForm(!showUploadForm)}
              className="bg-white text-blue-600 hover:bg-blue-50"
            >
              <Upload className="w-4 h-4 mr-2" />
              Validar Investimento
            </Button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 border-b border-gray-200 dark:border-slate-700 overflow-x-auto">
          <button
            onClick={() => setActiveTab('classification')}
            className={cn(
              "px-4 py-2 font-medium border-b-2 transition whitespace-nowrap",
              activeTab === 'classification'
                ? 'border-blue-600 text-blue-600 dark:text-blue-400'
                : 'border-transparent text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
            )}
          >
            📊 Classificação
          </button>
          <button
            onClick={() => setActiveTab('recent')}
            className={cn(
              "px-4 py-2 font-medium border-b-2 transition whitespace-nowrap",
              activeTab === 'recent'
                ? 'border-blue-600 text-blue-600 dark:text-blue-400'
                : 'border-transparent text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
            )}
          >
            📋 Minhas Análises ({validations.length})
          </button>
          <button
            onClick={() => setActiveTab('education')}
            className={cn(
              "px-4 py-2 font-medium border-b-2 transition whitespace-nowrap",
              activeTab === 'education'
                ? 'border-blue-600 text-blue-600 dark:text-blue-400'
                : 'border-transparent text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
            )}
          >
            <BookOpen className="w-4 h-4 inline mr-2" />
            Educação
          </button>
        </div>

        {loading ? renderLoading() : (
          <>
            {/* Upload Form */}
            {showUploadForm && (
              <UploadForm
                formData={formData}
                setFormData={setFormData}
                onSubmit={handleSubmitValidation}
                onCancel={() => setShowUploadForm(false)}
              />
            )}

            {/* Classification Tab */}
            {activeTab === 'classification' && (
              <ClassificationTab groupedProducts={groupedProducts} />
            )}

            {/* Recent Validations Tab */}
            {activeTab === 'recent' && (
              <RecentValidationsTab validations={validations} />
            )}

            {/* Education Tab */}
            {activeTab === 'education' && (
              <EducationTab
                faq={faq}
                glossary={glossary}
                expandedFAQ={expandedFAQ}
                setExpandedFAQ={setExpandedFAQ}
                expandedGlossary={expandedGlossary}
                setExpandedGlossary={setExpandedGlossary}
              />
            )}
          </>
        )}
      </div>
    </DashboardLayout>
  );
}

function UploadForm({ formData, setFormData, onSubmit, onCancel }) {
  return (
    <div className="bg-white dark:bg-slate-800 rounded-lg border border-gray-200 dark:border-slate-700 p-6">
      <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Validar um Investimento</h2>

      <form onSubmit={onSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Nome do Produto *
            </label>
            <input
              type="text"
              required
              value={formData.productName}
              onChange={(e) => setFormData({ ...formData, productName: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-slate-900 text-gray-900 dark:text-white"
              placeholder="Ex: CDB do Banco X"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Quem está oferecendo *
            </label>
            <input
              type="text"
              required
              value={formData.offeredBy}
              onChange={(e) => setFormData({ ...formData, offeredBy: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-slate-900 text-gray-900 dark:text-white"
              placeholder="Ex: Banco X, Corretora Y, Pessoa"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Retorno Prometido (% a.a.) *
            </label>
            <input
              type="number"
              required
              step="0.1"
              value={formData.promisedReturn}
              onChange={(e) => setFormData({ ...formData, promisedReturn: parseFloat(e.target.value) })}
              className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-slate-900 text-gray-900 dark:text-white"
              placeholder="Ex: 12.5"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Prazo (meses) *
            </label>
            <input
              type="number"
              required
              value={formData.termMonths}
              onChange={(e) => setFormData({ ...formData, termMonths: parseInt(e.target.value) })}
              className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-slate-900 text-gray-900 dark:text-white"
              placeholder="Ex: 12"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Valor Mínimo (R$)
            </label>
            <input
              type="number"
              value={formData.minimumValue}
              onChange={(e) => setFormData({ ...formData, minimumValue: parseFloat(e.target.value) })}
              className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-slate-900 text-gray-900 dark:text-white"
              placeholder="Ex: 1000"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Sua Dúvida Específica
          </label>
          <textarea
            value={formData.userQuestion}
            onChange={(e) => setFormData({ ...formData, userQuestion: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-slate-900 text-gray-900 dark:text-white"
            placeholder="Ex: Será que é seguro? Qual é o risco?"
            rows="3"
          />
        </div>

        <div className="flex gap-2">
          <Button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white">
            <Upload className="w-4 h-4 mr-2" />
            Validar
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            className="text-gray-700 dark:text-gray-300"
          >
            Cancelar
          </Button>
        </div>
      </form>
    </div>
  );
}

function ClassificationTab({ groupedProducts }) {
  const levels = [
    { num: 1, name: '🟢 Máxima Segurança', color: 'green' },
    { num: 2, name: '🟡 Crédito Bancário', color: 'yellow' },
    { num: 3, name: '🟡 Fundos', color: 'yellow' },
    { num: 4, name: '🟠 Menos Conservador', color: 'orange' },
    { num: 5, name: '🔴 Risco Crítico', color: 'red' }
  ];

  return (
    <div className="space-y-6">
      {levels.map(level => (
        <div key={level.num} className="bg-white dark:bg-slate-800 rounded-lg border border-gray-200 dark:border-slate-700 p-6">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">{level.name}</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {groupedProducts[level.num]?.map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          {(!groupedProducts[level.num] || groupedProducts[level.num].length === 0) && (
            <p className="text-gray-500 dark:text-gray-400">Nenhum produto neste nível</p>
          )}
        </div>
      ))}
    </div>
  );
}

function ProductCard({ product }) {
  const [expanded, setExpanded] = useState(false);

  const colors = {
    green: {
      bg: 'bg-green-50 dark:bg-green-900/10',
      border: 'border-green-200 dark:border-green-900/30',
      text: 'text-green-900 dark:text-green-100',
      subtext: 'text-green-800 dark:text-green-200',
      badge: 'bg-green-100 dark:bg-green-900/40 text-green-800 dark:text-green-200'
    },
    yellow: {
      bg: 'bg-yellow-50 dark:bg-yellow-900/10',
      border: 'border-yellow-200 dark:border-yellow-900/30',
      text: 'text-yellow-900 dark:text-yellow-100',
      subtext: 'text-yellow-800 dark:text-yellow-200',
      badge: 'bg-yellow-100 dark:bg-yellow-900/40 text-yellow-800 dark:text-yellow-200'
    },
    orange: {
      bg: 'bg-orange-50 dark:bg-orange-900/10',
      border: 'border-orange-200 dark:border-orange-900/30',
      text: 'text-orange-900 dark:text-orange-100',
      subtext: 'text-orange-800 dark:text-orange-200',
      badge: 'bg-orange-100 dark:bg-orange-900/40 text-orange-800 dark:text-orange-200'
    },
    red: {
      bg: 'bg-red-50 dark:bg-red-900/10',
      border: 'border-red-200 dark:border-red-900/30',
      text: 'text-red-900 dark:text-red-100',
      subtext: 'text-red-800 dark:text-red-200',
      badge: 'bg-red-100 dark:bg-red-900/40 text-red-800 dark:text-red-200'
    }
  };

  const getColorKey = (level) => {
    if (level === 1) return 'green';
    if (level === 2 || level === 3) return 'yellow';
    if (level === 4) return 'orange';
    return 'red';
  };

  const style = colors[getColorKey(product.level)];

  return (
    <div className={cn("rounded-lg border p-4 transition-all hover:shadow-sm", style.bg, style.border)}>
      <div className="flex items-start justify-between mb-2">
        <div>
          <h3 className={cn("font-semibold", style.text)}>
            {product.name}
          </h3>
          <p className={cn("text-sm", style.subtext)}>
            {product.description}
          </p>
        </div>
        <span className={cn("inline-block px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap", style.badge)}>
          Risco: {product.risk_score_min}/10
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2 text-xs mb-3">
        <div>
          <p className="text-gray-600 dark:text-gray-400">Rentabilidade</p>
          <p className="font-semibold text-gray-900 dark:text-gray-200">{product.profitability_min}% - {product.profitability_max}% a.a.</p>
        </div>
        <div>
          <p className="text-gray-600 dark:text-gray-400">Volatilidade</p>
          <p className="font-semibold text-gray-900 dark:text-gray-200 capitalize">{product.volatility}</p>
        </div>
        <div>
          <p className="text-gray-600 dark:text-gray-400">Liquidez</p>
          <p className="font-semibold text-gray-900 dark:text-gray-200 capitalize">{product.liquidity}</p>
        </div>
        <div>
          <p className="text-gray-600 dark:text-gray-400">Garantia</p>
          <p className="font-semibold text-gray-900 dark:text-gray-200 uppercase">{product.guarantee}</p>
        </div>
      </div>

      <button
        onClick={() => setExpanded(!expanded)}
        className="text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 text-sm font-medium flex items-center gap-1"
      >
        {expanded ? 'Menos detalhes' : 'Mais detalhes'}
        {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
      </button>

      {expanded && (
        <div className="mt-3 pt-3 border-t border-gray-300 dark:border-gray-600 space-y-2 text-sm">
          {product.positive_points && (
            <div>
              <p className="font-semibold text-green-700 dark:text-green-400">✅ Pontos Positivos:</p>
              <ul className="list-disc list-inside text-gray-700 dark:text-gray-300">
                {product.positive_points.map((point, i) => (
                  <li key={i}>{point}</li>
                ))}
              </ul>
            </div>
          )}

          {product.attention_points && (
            <div>
              <p className="font-semibold text-orange-700 dark:text-orange-400">⚠️ Pontos de Atenção:</p>
              <ul className="list-disc list-inside text-gray-700 dark:text-gray-300">
                {product.attention_points.map((point, i) => (
                  <li key={i}>{point}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function RecentValidationsTab({ validations }) {
  if (validations.length === 0) {
    return (
      <div className="bg-gray-50 dark:bg-slate-800 rounded-lg border border-gray-200 dark:border-slate-700 p-12 text-center">
        <p className="text-gray-600 dark:text-gray-400 mb-4">Nenhuma análise realizada ainda</p>
        <p className="text-sm text-gray-500 dark:text-gray-400">Clique em "Validar Investimento" para começar</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {validations.map(validation => (
        <ValidationCard key={validation.id} validation={validation} />
      ))}
    </div>
  );
}

function ValidationCard({ validation }) {
  const getRiskColorKey = (score) => {
    if (score <= 2) return 'green';
    if (score <= 4) return 'yellow';
    if (score <= 7) return 'orange';
    return 'red';
  };
  
  const colors = {
    green: {
      bg: 'bg-green-50 dark:bg-green-900/10',
      border: 'border-green-200 dark:border-green-900/30',
      text: 'text-green-900 dark:text-green-100',
      subtext: 'text-green-800 dark:text-green-200',
      alert: 'bg-green-100 dark:bg-green-900/40 text-green-800 dark:text-green-200'
    },
    yellow: {
      bg: 'bg-yellow-50 dark:bg-yellow-900/10',
      border: 'border-yellow-200 dark:border-yellow-900/30',
      text: 'text-yellow-900 dark:text-yellow-100',
      subtext: 'text-yellow-800 dark:text-yellow-200',
      alert: 'bg-yellow-100 dark:bg-yellow-900/40 text-yellow-800 dark:text-yellow-200'
    },
    orange: {
      bg: 'bg-orange-50 dark:bg-orange-900/10',
      border: 'border-orange-200 dark:border-orange-900/30',
      text: 'text-orange-900 dark:text-orange-100',
      subtext: 'text-orange-800 dark:text-orange-200',
      alert: 'bg-orange-100 dark:bg-orange-900/40 text-orange-800 dark:text-orange-200'
    },
    red: {
      bg: 'bg-red-50 dark:bg-red-900/10',
      border: 'border-red-200 dark:border-red-900/30',
      text: 'text-red-900 dark:text-red-100',
      subtext: 'text-red-800 dark:text-red-200',
      alert: 'bg-red-100 dark:bg-red-900/40 text-red-800 dark:text-red-200'
    }
  };

  const style = colors[getRiskColorKey(validation.risk_score)];

  return (
    <div className={cn("rounded-lg border p-4", style.bg, style.border)}>
      <div className="flex items-start justify-between mb-3">
        <div>
          <h3 className={cn("font-semibold", style.text)}>{validation.product_name}</h3>
          <p className={cn("text-sm", style.subtext)}>
            Oferecido por: {validation.offered_by}
          </p>
        </div>
        <div className="text-right">
          <p className={cn("text-3xl font-bold", style.text.replace('900', '600').replace('100', '400'))}>{validation.risk_score}</p>
          <p className={cn("text-xs", style.subtext)}>Nota de Risco</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 text-sm mb-3">
        <div>
          <p className="text-gray-600 dark:text-gray-400">Retorno Prometido</p>
          <p className="font-semibold text-gray-900 dark:text-white">{validation.promised_return}% a.a.</p>
        </div>
        <div>
          <p className="text-gray-600 dark:text-gray-400">Prazo</p>
          <p className="font-semibold text-gray-900 dark:text-white">{validation.term_months} meses</p>
        </div>
      </div>

      {validation.analysis_result && (
        <div className="space-y-2 text-sm mb-3">
          {validation.analysis_result.redFlags && validation.analysis_result.redFlags.length > 0 && (
            <div className="p-2 bg-red-100 dark:bg-red-900/40 rounded text-red-800 dark:text-red-200">
              <p className="font-medium flex items-center gap-1"><AlertTriangle className="w-3 h-3" /> Sinais de Alerta:</p>
              <ul className="list-disc list-inside">
                {validation.analysis_result.redFlags.map((flag, i) => (
                  <li key={i}>{flag}</li>
                ))}
              </ul>
            </div>
          )}

          {validation.analysis_result.positivePoints && validation.analysis_result.positivePoints.length > 0 && (
            <div className="p-2 bg-green-100 dark:bg-green-900/40 rounded text-green-800 dark:text-green-200">
              <p className="font-medium flex items-center gap-1"><CheckCircle className="w-3 h-3" /> Pontos Positivos:</p>
              <ul className="list-disc list-inside">
                {validation.analysis_result.positivePoints.map((point, i) => (
                  <li key={i}>{point}</li>
                ))}
              </ul>
            </div>
          )}

          {validation.analysis_result.attentionPoints && validation.analysis_result.attentionPoints.length > 0 && (
            <div className="p-2 bg-yellow-100 dark:bg-yellow-900/40 rounded text-yellow-800 dark:text-yellow-200">
              <p className="font-medium flex items-center gap-1"><Info className="w-3 h-3" /> Pontos de Atenção:</p>
              <ul className="list-disc list-inside">
                {validation.analysis_result.attentionPoints.map((point, i) => (
                  <li key={i}>{point}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      <div className="flex gap-2">
        <Button variant="outline" size="sm" className="flex-1 text-gray-700 dark:text-gray-300 border-gray-300 dark:border-slate-600">
          <MessageCircle className="w-4 h-4 mr-2" />
          Quero mais ajuda
        </Button>
        <Button variant="outline" size="sm" className="flex-1 text-gray-700 dark:text-gray-300 border-gray-300 dark:border-slate-600">
          <Save className="w-4 h-4 mr-2" />
          Salvar
        </Button>
      </div>
    </div>
  );
}

function EducationTab({ faq, glossary, expandedFAQ, setExpandedFAQ, expandedGlossary, setExpandedGlossary }) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* FAQ */}
      <div className="bg-white dark:bg-slate-800 rounded-lg border border-gray-200 dark:border-slate-700 p-6">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">❓ Perguntas Frequentes</h2>

        <div className="space-y-2">
          {faq.length === 0 ? (
            <p className="text-gray-500 dark:text-gray-400">Nenhuma pergunta disponível</p>
          ) : (
            faq.map(item => (
              <div key={item.id} className="border border-gray-200 dark:border-slate-700 rounded-lg">
                <button
                  onClick={() => setExpandedFAQ(expandedFAQ === item.id ? null : item.id)}
                  className="w-full text-left px-4 py-3 hover:bg-gray-50 dark:hover:bg-slate-700 flex items-center justify-between"
                >
                  <span className="font-medium text-gray-900 dark:text-gray-200">{item.question}</span>
                  <ChevronDown className={`w-4 h-4 transition text-gray-500 dark:text-gray-400 ${expandedFAQ === item.id ? 'rotate-180' : ''}`} />
                </button>

                {expandedFAQ === item.id && (
                  <div className="px-4 py-3 bg-gray-50 dark:bg-slate-700/50 border-t border-gray-200 dark:border-slate-700 text-sm text-gray-700 dark:text-gray-300">
                    {item.answer}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      {/* Glossary */}
      <div className="bg-white dark:bg-slate-800 rounded-lg border border-gray-200 dark:border-slate-700 p-6">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">📚 Glossário</h2>

        <div className="space-y-2">
          {glossary.length === 0 ? (
            <p className="text-gray-500 dark:text-gray-400">Nenhum termo disponível</p>
          ) : (
            glossary.map(term => (
              <div key={term.id} className="border border-gray-200 dark:border-slate-700 rounded-lg">
                <button
                  onClick={() => setExpandedGlossary(expandedGlossary === term.id ? null : term.id)}
                  className="w-full text-left px-4 py-3 hover:bg-gray-50 dark:hover:bg-slate-700 flex items-center justify-between"
                >
                  <span className="font-medium text-gray-900 dark:text-gray-200">{term.term}</span>
                  <ChevronDown className={`w-4 h-4 transition text-gray-500 dark:text-gray-400 ${expandedGlossary === term.id ? 'rotate-180' : ''}`} />
                </button>

                {expandedGlossary === term.id && (
                  <div className="px-4 py-3 bg-gray-50 dark:bg-slate-700/50 border-t border-gray-200 dark:border-slate-700 text-sm text-gray-700 dark:text-gray-300 space-y-2">
                    <p><strong className="text-gray-900 dark:text-gray-100">Definição:</strong> {term.definition}</p>
                    {term.example && <p><strong className="text-gray-900 dark:text-gray-100">Exemplo:</strong> {term.example}</p>}
                    {term.related_terms && term.related_terms.length > 0 && (
                      <p><strong className="text-gray-900 dark:text-gray-100">Termos relacionados:</strong> {term.related_terms.join(', ')}</p>
                    )}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
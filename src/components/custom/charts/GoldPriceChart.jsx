'use client';

import { useState, useEffect } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Line } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const GoldPriceChart = () => {
  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('daily'); // daily, weekly, monthly
  const [error, setError] = useState(null);

  const timeRangeLabels = {
    daily: 'روزانه',
    weekly: 'هفتگی', 
    monthly: 'ماهانه'
  };

  const fetchChartData = async (range) => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch(`/api/gold-price/chart?range=${range}`);
      if (!response.ok) {
        throw new Error('خطا در دریافت داده‌های نمودار');
      }
      
      const data = await response.json();
      setChartData(data);
    } catch (err) {
      setError(err.message);
      console.error('Error fetching chart data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchChartData(timeRange);
  }, [timeRange]);

  const formatPrice = (value) => {
    return new Intl.NumberFormat('fa-IR').format(value) + ' تومان';
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    if (timeRange === 'daily') {
      return date.toLocaleDateString('fa-IR', { 
        month: 'short', 
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } else if (timeRange === 'weekly') {
      return date.toLocaleDateString('fa-IR', { 
        month: 'short', 
        day: 'numeric'
      });
    } else {
      return date.toLocaleDateString('fa-IR', { 
        year: 'numeric',
        month: 'short'
      });
    }
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        backgroundColor: 'white',
        titleColor: '#374151',
        bodyColor: '#b47d27',
        borderColor: '#e5e7eb',
        borderWidth: 1,
        cornerRadius: 8,
        displayColors: false,
        callbacks: {
          title: function(context) {
            return formatDate(context[0].label);
          },
          label: function(context) {
            return `قیمت: ${formatPrice(context.parsed.y)}`;
          }
        }
      }
    },
    scales: {
      x: {
        grid: {
          color: '#e2e8f0',
          drawBorder: false,
        },
        ticks: {
          color: '#64748b',
          font: {
            size: 12
          },
          callback: function(value, index) {
            return formatDate(chartData[index]?.timestamp);
          }
        }
      },
      y: {
        grid: {
          color: '#e2e8f0',
          drawBorder: false,
        },
        ticks: {
          color: '#64748b',
          font: {
            size: 12
          },
          callback: function(value) {
            return new Intl.NumberFormat('fa-IR').format(value / 1000000) + 'M';
          }
        }
      }
    },
    elements: {
      point: {
        radius: 4,
        hoverRadius: 6,
        backgroundColor: '#b47d27',
        borderColor: '#b47d27',
        borderWidth: 2,
      },
      line: {
        borderColor: '#b47d27',
        borderWidth: 3,
        tension: 0.1,
      }
    }
  };

  const chartDataConfig = {
    labels: chartData.map(item => item.timestamp),
    datasets: [
      {
        label: 'قیمت طلا',
        data: chartData.map(item => item.buyPrice),
        fill: true,
        backgroundColor: 'rgba(180, 125, 39, 0.1)',
        borderColor: '#b47d27',
        borderWidth: 3,
        pointBackgroundColor: '#b47d27',
        pointBorderColor: '#b47d27',
        pointBorderWidth: 2,
        pointRadius: 4,
        pointHoverRadius: 6,
        tension: 0.1,
      }
    ]
  };

  

  if (loading) {
    return (
      <div className="h-64 bg-slate-50 rounded-lg flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#b47d27] mx-auto mb-2"></div>
          <p className="text-slate-400">در حال بارگذاری نمودار...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="h-64 bg-red-50 rounded-lg flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-500 mb-2">خطا در بارگذاری نمودار</p>
          <p className="text-sm text-red-400">{error}</p>
          <button 
            onClick={() => fetchChartData(timeRange)}
            className="mt-2 px-4 py-2 bg-[#b47d27] text-white rounded-md text-sm hover:bg-[#9a6b22] transition-colors"
          >
            تلاش مجدد
          </button>
        </div>
      </div>
    );
  }

  if (!chartData || chartData.length === 0) {
    return (
      <div className="h-64 bg-slate-50 rounded-lg flex items-center justify-center">
        <p className="text-slate-400">داده‌ای برای نمایش وجود ندارد</p>
      </div>
    );
  }

  return (
    <div className="w-full">
      {/* Time Range Filter Buttons */}
      <div className="flex gap-2 mb-4 justify-end">
        <button 
          onClick={() => setTimeRange('daily')}
          className={`px-3 py-1 text-sm rounded-md transition-colors ${
            timeRange === 'daily' 
              ? 'bg-[#b47d27] text-white' 
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          روزانه
        </button>
        <button 
          onClick={() => setTimeRange('weekly')}
          className={`px-3 py-1 text-sm rounded-md transition-colors ${
            timeRange === 'weekly' 
              ? 'bg-[#b47d27] text-white' 
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          هفتگی
        </button>
        <button 
          onClick={() => setTimeRange('monthly')}
          className={`px-3 py-1 text-sm rounded-md transition-colors ${
            timeRange === 'monthly' 
              ? 'bg-[#b47d27] text-white' 
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          ماهانه
        </button>
      </div>
      
      {/* Chart */}
      <div className="h-64">
        <Line data={chartDataConfig}  options={chartOptions} />
      </div>
    </div>
  );
};

export default GoldPriceChart;

import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getHome } from "../service/api";

function HomePage() {
  const [homeData, setHomeData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [currentBanner, setCurrentBanner] = useState(0);
  const [showQRPopup, setShowQRPopup] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const navigate = useNavigate();

  // Load home data
  const loadHomeData = async () => {
    try {
      const token = localStorage.getItem("access_token");
      if (!token) {
        navigate("/login");
        return;
      }

      const response = await getHome(token);
      if (response.status === "success") {
        setHomeData(response.result);
      }
    } catch (err) {
      setError("Failed to load data");
      // If token expired, redirect to login
      if (err.response?.status === 401) {
        localStorage.removeItem("access_token");
        navigate("/login");
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Pull to refresh
  const handleRefresh = () => {
    setRefreshing(true);
    loadHomeData();
  };

  // Banner slider - change every 2 seconds
  useEffect(() => {
    if (homeData?.banner?.length > 0) {
      const interval = setInterval(() => {
        setCurrentBanner(prev => (prev + 1) % homeData.banner.length);
      }, 2000);
      return () => clearInterval(interval);
    }
  }, [homeData?.banner]);

  // Load data on component mount
  useEffect(() => {
    loadHomeData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto"></div>
          <p className="mt-2 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <p className="text-red-500">{error}</p>
          <button
            onClick={loadHomeData}
            className="mt-4 px-4 py-2 bg-blue-500 text-white rounded-lg"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Pull to Refresh Indicator */}
      {refreshing && (
        <div className="fixed top-0 left-0 right-0 bg-blue-500 text-white text-center py-2 z-50">
          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white inline-block mr-2"></div>
          Refreshing...
        </div>
      )}

      {/* Pull to Refresh Area */}
      <div
        className="w-full"
        onTouchStart={(e) => {
          const startY = e.touches[0].clientY;
          let currentY = startY;
          
          const handleTouchMove = (e) => {
            currentY = e.touches[0].clientY;
            const diff = currentY - startY;
            
            if (diff > 50 && window.scrollY === 0) {
              handleRefresh();
              document.removeEventListener('touchmove', handleTouchMove);
              document.removeEventListener('touchend', handleTouchEnd);
            }
          };
          
          const handleTouchEnd = () => {
            document.removeEventListener('touchmove', handleTouchMove);
            document.removeEventListener('touchend', handleTouchEnd);
          };
          
          document.addEventListener('touchmove', handleTouchMove);
          document.addEventListener('touchend', handleTouchEnd);
        }}
      >
        {/* Header */}
        <div className="bg-white px-4 py-6 shadow-sm">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-lg font-medium text-gray-800">
                {homeData?.greeting || "Hello"}
              </h1>
              <p className="text-xl font-bold text-gray-900 mt-1">
                {homeData?.name || "User"}
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-600">Saldo</p>
              <p className="text-lg font-bold text-green-600">
                Rp {homeData?.saldo?.toLocaleString('id-ID') || '0'}
              </p>
              <p className="text-sm text-gray-600 mt-1">
                {homeData?.point || 0} Points
              </p>
            </div>
          </div>
        </div>

        {/* Banner Slider */}
        {homeData?.banner && homeData.banner.length > 0 && (
          <div className="relative mx-4 mt-4 rounded-lg overflow-hidden">
            <img
              src={homeData.banner[currentBanner]}
              alt={`Banner ${currentBanner + 1}`}
              className="w-full h-48 object-cover"
              onError={(e) => {
                e.target.src = '/placeholder-banner.jpg';
              }}
            />
            
            {/* Banner Dots */}
            {homeData.banner.length > 1 && (
              <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-2">
                {homeData.banner.map((_, index) => (
                  <div
                    key={index}
                    className={`w-2 h-2 rounded-full ${
                      index === currentBanner ? 'bg-white' : 'bg-white/50'
                    }`}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* QR Code Section */}
        <div className="mx-4 mt-6 bg-white rounded-lg p-4 shadow-sm">
          <h3 className="text-lg font-semibold mb-3">QR Code</h3>
          <div className="flex justify-center">
            <button
              onClick={() => setShowQRPopup(true)}
              className="w-32 h-32 border-2 border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center hover:bg-gray-50 transition-colors"
            >
              <div className="w-16 h-16 bg-gray-200 rounded mb-2 flex items-center justify-center">
                <span className="text-2xl">📱</span>
              </div>
              <span className="text-sm text-gray-600">Tap to show QR</span>
            </button>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mx-4 mt-6 bg-white rounded-lg p-4 shadow-sm">
          <h3 className="text-lg font-semibold mb-3">Quick Actions</h3>
          <div className="grid grid-cols-2 gap-4">
            <button
              onClick={() => navigate("/menu")}
              className="bg-blue-500 text-white py-3 rounded-lg font-semibold hover:bg-blue-600 transition"
            >
              View Menu
            </button>
            <button className="bg-gray-200 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-300 transition">
              Order History
            </button>
          </div>
        </div>
      </div>

      {/* QR Code Popup */}
      {showQRPopup && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-lg p-6 w-full max-w-sm">
            <h3 className="text-lg font-semibold text-center mb-4">
              Show the QR Code below to the cashier
            </h3>
            <div className="flex justify-center mb-4">
              {homeData?.qrcode ? (
                <img
                  src={homeData.qrcode}
                  alt="QR Code"
                  className="w-48 h-48 border rounded-lg"
                  onError={(e) => {
                    e.target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZGRkIi8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJBcmlhbCIgZm9udC1zaXplPSIxNCIgZmlsbD0iIzk5OSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPk5vIFFSIENvZGU8L3RleHQ+PC9zdmc+';
                  }}
                />
              ) : (
                <div className="w-48 h-48 bg-gray-200 rounded-lg flex items-center justify-center">
                  <span className="text-gray-500">No QR Code</span>
                </div>
              )}
            </div>
            <button
              onClick={() => setShowQRPopup(false)}
              className="w-full bg-blue-500 text-white py-3 rounded-lg font-semibold"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Bottom Navigation */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200">
        <div className="flex">
          <button
            onClick={() => navigate("/home")}
            className="flex-1 py-3 px-4 text-center border-r border-gray-200"
          >
            <div className="text-blue-500">
              <div className="text-xl mb-1">🏠</div>
              <span className="text-xs font-medium">Home</span>
            </div>
          </button>
          <button
            onClick={() => navigate("/menu")}
            className="flex-1 py-3 px-4 text-center"
          >
            <div className="text-gray-400">
              <div className="text-xl mb-1">📋</div>
              <span className="text-xs font-medium">Menu</span>
            </div>
          </button>
        </div>
      </div>

      {/* Bottom Padding */}
      <div className="h-16"></div>
    </div>
  );
}

export default HomePage;
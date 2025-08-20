import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { getMenu } from "../service/api";

function MenuPage() {
  const [menuData, setMenuData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeCategory, setActiveCategory] = useState(0);
  const navigate = useNavigate();
  const categoryRefs = useRef([]);

  // Load menu data
  const loadMenuData = async () => {
    try {
      const token = localStorage.getItem("access_token");
      if (!token) {
        navigate("/login");
        return;
      }

      const response = await getMenu(token);
      if (response.status === "success") {
        setMenuData(response.result);
      }
    } catch (err) {
      setError("Failed to load menu data");
      // If token expired, redirect to login
      if (err.response?.status === 401) {
        localStorage.removeItem("access_token");
        navigate("/login");
      }
    } finally {
      setLoading(false);
    }
  };

  // Scroll to specific category
  const scrollToCategory = (index) => {
    setActiveCategory(index);
    if (categoryRefs.current[index]) {
      categoryRefs.current[index].scrollIntoView({
        behavior: "smooth",
        block: "start"
      });
    }
  };

  // Format price to Indonesian Rupiah
  const formatPrice = (price) => {
    return price.toLocaleString('id-ID');
  };

  // Load data on component mount
  useEffect(() => {
    loadMenuData();
  }, []);

  // Set up intersection observer to track active category
  useEffect(() => {
    if (!menuData?.categories) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const index = parseInt(entry.target.dataset.categoryIndex);
            setActiveCategory(index);
          }
        });
      },
      { threshold: 0.3, rootMargin: "-120px 0px -50% 0px" }
    );

    categoryRefs.current.forEach((ref) => {
      if (ref) observer.observe(ref);
    });

    return () => observer.disconnect();
  }, [menuData]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-white">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
          <p className="mt-2 text-gray-600">Loading menu...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-white">
        <div className="text-center">
          <p className="text-red-500">{error}</p>
          <button
            onClick={loadMenuData}
            className="mt-4 px-4 py-2 bg-gray-900 text-white rounded-lg"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <div className="px-4 py-6">
        <h1 className="text-xl font-bold text-gray-900 text-center">MENU</h1>
      </div>

      {/* Category Tabs */}
      {menuData?.categories && (
        <div className="px-4 mb-6">
          <div className="flex space-x-6 border-b border-gray-200">
            {menuData.categories.map((category, index) => (
              <button
                key={index}
                onClick={() => scrollToCategory(index)}
                className={`pb-3 text-sm font-medium transition-colors relative ${
                  activeCategory === index
                    ? "text-gray-900"
                    : "text-gray-400 hover:text-gray-600"
                }`}
              >
                {category.category_name}
                {activeCategory === index && (
                  <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gray-900"></div>
                )}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Menu Content */}
      <div className="pb-20 px-4">
        {menuData?.categories?.map((category, categoryIndex) => (
          <div
            key={categoryIndex}
            ref={(el) => (categoryRefs.current[categoryIndex] = el)}
            data-category-index={categoryIndex}
            className="mb-8"
          >
            {/* Category Title */}
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              {category.category_name}
            </h2>

            {/* Menu Items */}
            <div className="space-y-4">
              {category.menu.map((item, itemIndex) => (
                <div
                  key={itemIndex}
                  className="flex items-start space-x-3 py-2"
                >
                  {/* Menu Image */}
                  <div className="w-16 h-16 flex-shrink-0">
                    <img
                      src={item.photo}
                      alt={item.name}
                      className="w-full h-full object-cover rounded-lg"
                      onError={(e) => {
                        e.target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjQiIGhlaWdodD0iNjQiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHJlY3Qgd2lkdGg9IjEwMCUiIGhlaWdodD0iMTAwJSIgZmlsbD0iI2Y0ZjRmNCIgcng9IjgiLz48dGV4dCB4PSI1MCUiIHk9IjUwJSIgZm9udC1mYW1pbHk9IkFyaWFsIiBmb250LXNpemU9IjEwIiBmaWxsPSIjOTk5IiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBkeT0iLjNlbSI+SW1hZ2U8L3RleHQ+PC9zdmc+';
                      }}
                    />
                  </div>

                  {/* Menu Details */}
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start">
                      <div className="flex-1 pr-4">
                        <h3 className="text-base font-medium text-gray-900 mb-1">
                          {item.name}
                        </h3>
                        <p className="text-sm text-gray-500 leading-relaxed">
                          {item.description}
                        </p>
                      </div>
                      <div className="text-right">
                        <span className="text-base font-medium text-gray-900">
                          {formatPrice(item.price)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}

        {/* Empty State */}
        {!menuData?.categories?.length && !loading && (
          <div className="flex flex-col items-center justify-center py-12">
            <div className="text-6xl mb-4">🍽️</div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              No Menu Available
            </h3>
            <p className="text-gray-600 text-center">
              Menu items will appear here once loaded
            </p>
          </div>
        )}
      </div>

      {/* Bottom Navigation */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200">
        <div className="flex">
          <button
            onClick={() => navigate("/home")}
            className="flex-1 py-4 px-4 text-center"
          >
            <div className="text-gray-400">
              <div className="text-xl mb-1">🏠</div>
              <span className="text-xs font-medium">Home</span>
            </div>
          </button>
          <button
            onClick={() => navigate("/menu")}
            className="flex-1 py-4 px-4 text-center"
          >
            <div className="text-gray-900">
              <div className="text-xl mb-1">📋</div>
              <span className="text-xs font-medium">Menu</span>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
}

export default MenuPage;
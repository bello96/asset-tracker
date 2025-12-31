import { useState, useCallback } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  useNavigate,
  useLocation,
} from "react-router-dom";
import { AssetProvider, useAssets } from "./context";
import { TabBar, AssetModal, SellModal } from "./components";
import { Dashboard, AssetList, AssetDetail } from "./pages";
import type { Asset, CreateAssetRequest } from "./types";

function AppContent() {
  const navigate = useNavigate();
  const location = useLocation();
  const {
    assets,
    selectedAsset,
    setSelectedAsset,
    createAsset,
    updateAsset,
    sellAsset,
    retireAsset,
  } = useAssets();

  const [showModal, setShowModal] = useState(false);
  const [showSellModal, setShowSellModal] = useState(false);
  const [showDetail, setShowDetail] = useState(false);
  const [editingAsset, setEditingAsset] = useState<Asset | null>(null);

  // 根据路由判断当前激活的 tab
  const activeTab = location.pathname === "/assets" ? "list" : "dashboard";

  // 打开添加弹窗
  const handleAddClick = useCallback(() => {
    setEditingAsset(null);
    setShowModal(true);
  }, []);

  // 点击资产卡片 - 打开详情底部弹窗
  const handleAssetClick = useCallback(
    (assetId: number) => {
      const asset = assets.find((a) => a.id === assetId);
      if (asset) {
        setSelectedAsset(asset);
        setShowDetail(true);
      }
    },
    [assets, setSelectedAsset]
  );

  // 关闭详情
  const handleCloseDetail = useCallback(() => {
    setShowDetail(false);
    // 延迟清除选中资产，等待动画完成
    setTimeout(() => setSelectedAsset(null), 300);
  }, [setSelectedAsset]);

  // 保存资产
  const handleSave = useCallback(
    async (data: CreateAssetRequest & { id?: number }) => {
      if (data.id) {
        await updateAsset({ ...data, id: data.id });
      } else {
        await createAsset(data);
      }
      setShowModal(false);
      setEditingAsset(null);
    },
    [createAsset, updateAsset]
  );

  // 卖出资产
  const handleSell = useCallback(
    async (id: number, soldPrice: number, soldDate: string) => {
      await sellAsset(id, soldPrice, soldDate);
      setShowSellModal(false);
    },
    [sellAsset]
  );

  // 退役资产
  const handleRetire = useCallback(async () => {
    if (selectedAsset) {
      await retireAsset(selectedAsset.id);
    }
  }, [selectedAsset, retireAsset]);

  // 编辑资产（从列表页左滑调用）
  const handleEditAsset = useCallback((asset: Asset) => {
    setEditingAsset(asset);
    setShowModal(true);
  }, []);

  // Tab 切换 - 使用路由导航
  const handleTabChange = useCallback(
    (tab: string) => {
      if (tab === "dashboard") {
        navigate("/");
      } else if (tab === "list") {
        navigate("/assets");
      }
    },
    [navigate]
  );

  return (
    <div className="min-h-screen bg-gray-50 pb-28">
      {/* Header */}
      <header className="bg-gradient-to-r from-primary to-secondary text-white p-6 pt-12">
        <h1 className="text-2xl font-bold">有数</h1>
        <p className="text-white/80 text-sm mt-1">
          让每一件物品的来去，都心中有数
        </p>
      </header>

      {/* Main Content - 使用路由 */}
      <Routes>
        <Route
          path="/"
          element={
            <Dashboard
              onViewAll={() => navigate("/assets")}
              onAssetClick={handleAssetClick}
            />
          }
        />
        <Route
          path="/assets"
          element={
            <AssetList
              onAssetClick={handleAssetClick}
              onAddClick={handleAddClick}
              onEditAsset={handleEditAsset}
            />
          }
        />
      </Routes>

      {/* Bottom Navigation */}
      <TabBar
        activeTab={activeTab}
        onTabChange={handleTabChange}
        onAddClick={handleAddClick}
      />

      {/* Asset Detail Bottom Sheet */}
      <AssetDetail
        isOpen={showDetail}
        asset={selectedAsset}
        onClose={handleCloseDetail}
        onSell={() => setShowSellModal(true)}
        onRetire={handleRetire}
      />

      {/* Add/Edit Modal */}
      <AssetModal
        isOpen={showModal}
        asset={editingAsset}
        onClose={() => {
          setShowModal(false);
          setEditingAsset(null);
        }}
        onSave={handleSave}
      />

      {/* Sell Modal */}
      {showSellModal && selectedAsset && (
        <SellModal
          asset={selectedAsset}
          onClose={() => setShowSellModal(false)}
          onSell={handleSell}
        />
      )}
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AssetProvider>
        <AppContent />
      </AssetProvider>
    </BrowserRouter>
  );
}

export default App;

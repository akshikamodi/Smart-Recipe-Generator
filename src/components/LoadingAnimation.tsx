export default function LoadingAnimation() {
  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center">
      <div className="bg-white rounded-2xl p-8 max-w-md w-full mx-4 shadow-2xl">
        <div className="flex flex-col items-center space-y-6">
          <div className="relative w-24 h-24">
            <div className="absolute inset-0 border-4 border-emerald-200 rounded-full"></div>
            <div className="absolute inset-0 border-4 border-emerald-600 rounded-full border-t-transparent animate-spin"></div>
            <div className="absolute inset-3 border-4 border-emerald-400 rounded-full border-t-transparent animate-spin animation-delay-150" style={{ animationDirection: 'reverse' }}></div>
          </div>

          <div className="text-center space-y-2">
            <h3 className="text-xl font-semibold text-gray-800">Finding Perfect Recipes</h3>
            <p className="text-gray-600 text-sm">Analyzing your ingredients and matching with our database...</p>
          </div>

          <div className="flex space-x-2">
            <div className="w-2 h-2 bg-emerald-500 rounded-full animate-bounce"></div>
            <div className="w-2 h-2 bg-emerald-500 rounded-full animate-bounce animation-delay-200"></div>
            <div className="w-2 h-2 bg-emerald-500 rounded-full animate-bounce animation-delay-400"></div>
          </div>
        </div>
      </div>
    </div>
  );
}

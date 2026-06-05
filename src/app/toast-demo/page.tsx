"use client";

import { useToast } from "@/components/toast";

export default function ToastDemoPage() {
  const toast = useToast();

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="bg-white rounded-xl shadow-lg p-10 max-w-md w-full">
        <h1 className="text-2xl font-bold text-gray-800 mb-2">Toast 通知演示</h1>
        <p className="text-gray-500 mb-8 text-sm">
          点击下方按钮触发不同类型的 Toast 通知
        </p>

        <div className="flex flex-col gap-4">
          <button
            onClick={() => toast.success("操作成功！工单已提交")}
            className="w-full flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white font-medium py-3 px-6 rounded-lg transition-colors"
          >
            成功通知 (success)
          </button>

          <button
            onClick={() => toast.error("操作失败：网络连接超时")}
            className="w-full flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white font-medium py-3 px-6 rounded-lg transition-colors"
          >
            错误通知 (error)
          </button>

          <button
            onClick={() => toast.info("温馨提醒：您的工单正在处理中")}
            className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-6 rounded-lg transition-colors"
          >
            提示通知 (info)
          </button>
        </div>

        <div className="mt-10 p-4 bg-gray-50 rounded-lg">
          <h2 className="text-sm font-semibold text-gray-600 mb-2">功能说明</h2>
          <ul className="text-xs text-gray-500 space-y-1">
            <li>- Toast 出现在屏幕右下角</li>
            <li>- 3 秒后自动消失（fade-out 动画）</li>
            <li>- 出现时有 slide-in 从右滑入动画</li>
            <li>- 点击 × 按钮可手动关闭</li>
            <li>- 支持同时显示多条通知</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

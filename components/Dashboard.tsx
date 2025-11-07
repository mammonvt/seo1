import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import Card from './shared/Card';
import { ICONS } from '../constants';

const performanceData = [
  { name: 'Thg 1', clicks: 400, impressions: 2400 },
  { name: 'Thg 2', clicks: 300, impressions: 1398 },
  { name: 'Thg 3', clicks: 200, impressions: 9800 },
  { name: 'Thg 4', clicks: 278, impressions: 3908 },
  { name: 'Thg 5', clicks: 189, impressions: 4800 },
  { name: 'Thg 6', clicks: 239, impressions: 3800 },
  { name: 'Thg 7', clicks: 349, impressions: 4300 },
];

const todoData = [
  { id: 1, title: "Làm mới 'Công cụ SEO tốt nhất 2023'", priority: 'High', decay: -15 },
  { id: 2, title: "Cập nhật liên kết nội bộ cho 'SERP là gì'", priority: 'Medium', decay: -5 },
  { id: 3, title: "Phân tích SERP cho 'AI trong content marketing'", priority: 'Low', decay: 0 },
];

const Dashboard: React.FC = () => {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-slate-800">Bảng điều khiển</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card title="Thứ hạng TB" value="7.2" change="+0.5" icon={ICONS.rank} />
        <Card title="Tổng số nhấp chuột" value="12,450" change="+12%" icon={ICONS.clicks} />
        <Card title="Lượt hiển thị" value="1.2M" change="+8%" icon={ICONS.impressions} />
        <Card title="CTR trung bình" value="1.04%" change="-0.02%" icon={ICONS.ctr} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white p-6 rounded-lg shadow-sm">
          <h2 className="text-lg font-semibold text-slate-800 mb-4">Tổng quan hiệu suất</h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={performanceData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="name" stroke="#64748b" fontSize={12} />
              <YAxis yAxisId="left" stroke="#64748b" fontSize={12} />
              <YAxis yAxisId="right" orientation="right" stroke="#64748b" fontSize={12} />
              <Tooltip contentStyle={{ backgroundColor: 'white', border: '1px solid #e2e8f0', borderRadius: '0.5rem' }} />
              <Legend wrapperStyle={{ fontSize: '14px' }} />
              <Line yAxisId="left" type="monotone" dataKey="impressions" name="Lượt hiển thị" stroke="#8884d8" activeDot={{ r: 8 }} />
              <Line yAxisId="right" type="monotone" dataKey="clicks" name="Nhấp chuột" stroke="#82ca9d" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div>
          <h2 className="text-lg font-semibold text-slate-800 mb-4">Cần làm mới nội dung</h2>
          <div className="space-y-4">
            {todoData.map(item => (
              <div key={item.id} className="bg-white p-4 rounded-lg shadow-sm border border-slate-200">
                <div className="flex items-start">
                  <div className={`mr-3 mt-1.5 flex-shrink-0 w-3 h-3 rounded-full ${item.priority === 'High' ? 'bg-error-500' : item.priority === 'Medium' ? 'bg-warning-500' : 'bg-green-500'}`}></div>
                  <div>
                    <p className="font-medium text-slate-800">{item.title}</p>
                    <p className="text-sm text-slate-500">
                      {item.decay < 0 ? `Vị trí giảm ${Math.abs(item.decay)}% trong 30 ngày qua` : 'Vị trí ổn định'}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
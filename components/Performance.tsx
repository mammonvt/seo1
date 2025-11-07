import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import Card from './shared/Card';
import { ICONS } from '../constants';

// Mock data for the performance page
const chartData = Array.from({ length: 30 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - (29 - i));
    return {
        name: date.toLocaleDateString('vi-VN', { month: 'numeric', day: 'numeric' }),
        clicks: 1200 + i * 15 + Math.sin(i / 3) * 100 + Math.random() * 50,
        impressions: 80000 + i * 100 + Math.sin(i/5) * 5000 + Math.random() * 2000,
    };
}).map(d => ({ ...d, clicks: Math.round(d.clicks), impressions: Math.round(d.impressions) }));

const topKeywords = [
    { keyword: "ai trong content marketing", clicks: 1250, impressions: 45000, position: 2.1 },
    { keyword: "công cụ seo gemini", clicks: 980, impressions: 32000, position: 3.5 },
    { keyword: "tối ưu hóa bài viết seo", clicks: 750, impressions: 68000, position: 5.8 },
    { keyword: "nghiên cứu từ khóa bằng ai", clicks: 520, impressions: 21000, position: 4.2 },
    { keyword: "tạo dàn ý tự động", clicks: 410, impressions: 15000, position: 6.1 },
];

const topWinners = [
    { keyword: "cách viết bài chuẩn seo 2024", positionChange: 15, clicksChange: 250 },
    { keyword: "gemini api cho seo", positionChange: 12, clicksChange: 180 },
    { keyword: "xu hướng content marketing", positionChange: 9, clicksChange: 120 },
];

const topLosers = [
    { keyword: "seo on-page là gì", positionChange: -8, clicksChange: -150 },
    { keyword: "backlink chất lượng", positionChange: -11, clicksChange: -95 },
    { keyword: "phân tích đối thủ cạnh tranh", positionChange: -5, clicksChange: -80 },
];

const Performance: React.FC = () => {
    const renderChange = (change: number) => (
        <span className={change > 0 ? 'text-green-600' : 'text-red-600'}>
            {change > 0 ? '▲' : '▼'} {Math.abs(change)}
        </span>
    );

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-slate-800">Phân tích Hiệu suất</h1>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <Card title="Tổng số nhấp chuột" value="35,8K" change="+15.2%" icon={ICONS.clicks} />
                <Card title="Lượt hiển thị" value="2.1M" change="+11.8%" icon={ICONS.impressions} />
                <Card title="CTR trung bình" value="1.71%" change="+0.15%" icon={ICONS.ctr} />
                <Card title="Vị trí trung bình" value="8.4" change="-0.7" icon={ICONS.rank} />
            </div>

            <div className="bg-white p-6 rounded-lg shadow-sm">
                <h2 className="text-lg font-semibold text-slate-900 mb-4">Tổng quan 30 ngày qua</h2>
                <ResponsiveContainer width="100%" height={350}>
                    <LineChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                        <XAxis dataKey="name" stroke="#64748b" fontSize={12} tickMargin={10} />
                        <YAxis yAxisId="left" stroke="#64748b" fontSize={12} tickFormatter={(value) => `${(value / 1000)}k`} />
                        <YAxis yAxisId="right" orientation="right" stroke="#82ca9d" fontSize={12} />
                        <Tooltip contentStyle={{ backgroundColor: 'white', border: '1px solid #e2e8f0', borderRadius: '0.5rem' }} />
                        <Legend wrapperStyle={{ fontSize: '14px', paddingTop: '20px' }} />
                        <Line yAxisId="left" type="monotone" dataKey="impressions" name="Lượt hiển thị" stroke="#8884d8" strokeWidth={2} dot={false} activeDot={{ r: 6 }}/>
                        <Line yAxisId="right" type="monotone" dataKey="clicks" name="Nhấp chuột" stroke="#82ca9d" strokeWidth={2} dot={false} activeDot={{ r: 6 }} />
                    </LineChart>
                </ResponsiveContainer>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                 <div className="bg-white p-6 rounded-lg shadow-sm">
                     <h2 className="text-lg font-semibold text-slate-900 mb-4">Top Tăng trưởng</h2>
                     <table className="w-full text-sm text-left">
                         <thead className="text-xs text-slate-500">
                             <tr>
                                 <th className="py-2 font-medium">Từ khóa</th>
                                 <th className="py-2 font-medium text-center">Vị trí</th>
                                 <th className="py-2 font-medium text-center">Nhấp chuột</th>
                             </tr>
                         </thead>
                         <tbody className="divide-y divide-slate-200">
                             {topWinners.map(item => (
                                 <tr key={item.keyword}>
                                     <td className="py-3 font-medium text-slate-800">{item.keyword}</td>
                                     <td className="py-3 text-center">{renderChange(item.positionChange)}</td>
                                     <td className="py-3 text-center">{renderChange(item.clicksChange)}</td>
                                 </tr>
                             ))}
                         </tbody>
                     </table>
                 </div>
                 <div className="bg-white p-6 rounded-lg shadow-sm">
                     <h2 className="text-lg font-semibold text-slate-900 mb-4">Top Sụt giảm</h2>
                     <table className="w-full text-sm text-left">
                         <thead className="text-xs text-slate-500">
                             <tr>
                                 <th className="py-2 font-medium">Từ khóa</th>
                                 <th className="py-2 font-medium text-center">Vị trí</th>
                                 <th className="py-2 font-medium text-center">Nhấp chuột</th>
                             </tr>
                         </thead>
                         <tbody className="divide-y divide-slate-200">
                             {topLosers.map(item => (
                                 <tr key={item.keyword}>
                                     <td className="py-3 font-medium text-slate-800">{item.keyword}</td>
                                     <td className="py-3 text-center">{renderChange(item.positionChange)}</td>
                                     <td className="py-3 text-center">{renderChange(item.clicksChange)}</td>
                                 </tr>
                             ))}
                         </tbody>
                     </table>
                 </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm overflow-x-auto">
                <h2 className="text-lg font-semibold text-slate-900 mb-4 p-6">Từ khóa hàng đầu</h2>
                <table className="w-full text-sm text-left text-slate-500">
                    <thead className="text-xs text-slate-700 uppercase bg-slate-50">
                        <tr>
                            <th scope="col" className="px-6 py-3 font-semibold">Từ khóa</th>
                            <th scope="col" className="px-6 py-3 font-semibold text-right">Nhấp chuột</th>
                            <th scope="col" className="px-6 py-3 font-semibold text-right">Lượt hiển thị</th>
                            <th scope="col" className="px-6 py-3 font-semibold text-right">Vị trí</th>
                        </tr>
                    </thead>
                    <tbody>
                        {topKeywords.map((kw) => (
                            <tr key={kw.keyword} className="bg-white border-b border-slate-200 hover:bg-slate-50">
                                <th scope="row" className="px-6 py-4 font-medium text-slate-900 whitespace-nowrap">
                                    {kw.keyword}
                                </th>
                                <td className="px-6 py-4 text-right">{kw.clicks.toLocaleString()}</td>
                                <td className="px-6 py-4 text-right">{kw.impressions.toLocaleString()}</td>
                                <td className="px-6 py-4 text-right">{kw.position.toFixed(1)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default Performance;

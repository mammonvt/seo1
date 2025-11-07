import React from 'react';

interface CardProps {
  title: string;
  value: string;
  change: string;
  icon?: React.ReactNode;
}

const Card: React.FC<CardProps> = ({ title, value, change, icon }) => {
  const isPositive = change.startsWith('+');
  return (
    <div className="bg-white p-6 rounded-lg shadow-sm">
      <div className="flex justify-between items-start">
        <h3 className="text-sm font-medium text-slate-500">{title}</h3>
        {icon && <div className="p-2 bg-primary-50 rounded-full text-primary-600">{icon}</div>}
      </div>
      <div className="mt-2 flex items-baseline">
        <p className="text-2xl font-semibold text-slate-900">{value}</p>
        <p className={`ml-2 flex items-baseline text-sm font-semibold ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
          {isPositive ? (
            <svg className="w-4 h-4 self-center mr-0.5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 17a.75.75 0 01-.75-.75V5.612L6.03 8.84a.75.75 0 11-1.06-1.06l4.25-4.25a.75.75 0 011.06 0l4.25 4.25a.75.75 0 11-1.06 1.06L10.75 5.612V16.25A.75.75 0 0110 17z" clipRule="evenodd" /></svg>
          ) : (
            <svg className="w-4 h-4 self-center mr-0.5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 3a.75.75 0 01.75.75v10.638l3.22-3.22a.75.75 0 111.06 1.06l-4.25 4.25a.75.75 0 01-1.06 0l-4.25-4.25a.75.75 0 111.06-1.06l3.22 3.22V3.75A.75.75 0 0110 3z" clipRule="evenodd" /></svg>
          )}
          {change}
        </p>
      </div>
    </div>
  );
};

export default Card;
import React from 'react';
import { SeoIssue } from '../../types';
import { ICONS } from '../../constants';

interface SeoIssueItemProps {
  issue: SeoIssue;
}

const SeoIssueItem: React.FC<SeoIssueItemProps> = ({ issue }) => {
  const getIcon = () => {
    switch (issue.severity) {
      case 'high':
        return <div className="text-error-500">{ICONS.error}</div>;
      case 'medium':
        return <div className="text-warning-500">{ICONS.warning}</div>;
      case 'low':
        return <div className="text-blue-500">{ICONS.keyword}</div>;
    }
  };

  return (
    <div className="flex items-start p-3 rounded-md bg-slate-50 border border-slate-200">
      <div className="flex-shrink-0 mr-3 mt-1">{getIcon()}</div>
      <div>
        <p className="text-sm font-semibold text-slate-800">{issue.message}</p>
        <p className="text-xs text-slate-500">{issue.suggestion}</p>
      </div>
    </div>
  );
};

export default SeoIssueItem;
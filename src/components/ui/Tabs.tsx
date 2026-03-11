import React, { useState, useRef, useCallback } from 'react';

interface Tab {
  id: string;
  label: string;
  icon?: React.ReactNode;
  disabled?: boolean;
}

interface TabsProps {
  tabs: Tab[];
  activeTab?: string;
  onChange?: (tabId: string) => void;
  children: React.ReactNode;
  className?: string;
}

interface TabPanelProps {
  tabId: string;
  children: React.ReactNode;
  className?: string;
}

const Tabs: React.FC<TabsProps> = ({
  tabs,
  activeTab: controlledActiveTab,
  onChange,
  children,
  className = '',
}) => {
  const [internalActiveTab, setInternalActiveTab] = useState(tabs[0]?.id ?? '');
  const tabListRef = useRef<HTMLDivElement>(null);

  const activeTab = controlledActiveTab ?? internalActiveTab;

  const handleTabClick = useCallback(
    (tabId: string) => {
      setInternalActiveTab(tabId);
      onChange?.(tabId);
    },
    [onChange]
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      const enabledTabs = tabs.filter((t) => !t.disabled);
      const currentIndex = enabledTabs.findIndex((t) => t.id === activeTab);

      let nextIndex: number | null = null;

      switch (e.key) {
        case 'ArrowRight':
        case 'ArrowDown':
          e.preventDefault();
          nextIndex = (currentIndex + 1) % enabledTabs.length;
          break;
        case 'ArrowLeft':
        case 'ArrowUp':
          e.preventDefault();
          nextIndex =
            (currentIndex - 1 + enabledTabs.length) % enabledTabs.length;
          break;
        case 'Home':
          e.preventDefault();
          nextIndex = 0;
          break;
        case 'End':
          e.preventDefault();
          nextIndex = enabledTabs.length - 1;
          break;
      }

      if (nextIndex !== null) {
        const nextTab = enabledTabs[nextIndex];
        handleTabClick(nextTab.id);
        const button = tabListRef.current?.querySelector<HTMLButtonElement>(
          `[data-tab-id="${nextTab.id}"]`
        );
        button?.focus();
      }
    },
    [tabs, activeTab, handleTabClick]
  );

  // Filter children to show only the active panel
  const panels = React.Children.toArray(children).filter(
    (child): child is React.ReactElement<TabPanelProps> =>
      React.isValidElement(child)
  );

  return (
    <div className={className}>
      {/* Tab list */}
      <div
        ref={tabListRef}
        role="tablist"
        aria-orientation="horizontal"
        onKeyDown={handleKeyDown}
        className="flex border-b border-gray-200 overflow-x-auto scrollbar-none"
      >
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              data-tab-id={tab.id}
              id={`tab-${tab.id}`}
              aria-selected={isActive}
              aria-controls={`tabpanel-${tab.id}`}
              tabIndex={isActive ? 0 : -1}
              disabled={tab.disabled}
              onClick={() => handleTabClick(tab.id)}
              className={`
                inline-flex items-center gap-2 px-4 py-3 text-sm font-medium
                whitespace-nowrap border-b-2 -mb-px transition-colors
                min-h-[44px] cursor-pointer
                focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-gkv)] focus-visible:ring-inset
                ${isActive
                  ? 'border-[var(--color-gkv)] text-[var(--color-gkv)]'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }
                ${tab.disabled ? 'opacity-50 cursor-not-allowed' : ''}
              `.trim()}
            >
              {tab.icon && <span aria-hidden="true">{tab.icon}</span>}
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab panels */}
      {panels.map((panel) => {
        const panelTabId = panel.props.tabId;
        const isActive = activeTab === panelTabId;
        return (
          <div
            key={panelTabId}
            role="tabpanel"
            id={`tabpanel-${panelTabId}`}
            aria-labelledby={`tab-${panelTabId}`}
            tabIndex={0}
            hidden={!isActive}
            className={panel.props.className}
          >
            {isActive && panel.props.children}
          </div>
        );
      })}
    </div>
  );
};

const TabPanel: React.FC<TabPanelProps> = ({ children, className = '' }) => {
  return <div className={className}>{children}</div>;
};

export { Tabs, TabPanel };
export type { TabsProps, TabPanelProps, Tab };

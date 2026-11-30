import { lazy } from 'react';
import type { ComponentProps } from 'react';
import { builtinView } from './builtinContext';
import type { CalendarViewDefinition } from '../viewDefinition';

const AssetsView = lazy(() => import('../AssetsView'));

/** Per-asset timeline with pools, maintenance badges and asset requests. */
export const assetsView: CalendarViewDefinition = builtinView({
  id: 'assets',
  label: 'Assets',
  group: 'operations',
  render: (_ctx, g) => (
    <AssetsView
      currentDate={g.cal.currentDate}
      events={g.visibleEvents}
      onEventClick={g.handleEventClick as unknown as (ev: unknown) => void}
      onDateSelect={g.handleScheduleDateSelect as unknown as ComponentProps<typeof AssetsView>['onDateSelect']}
      onPoolDateSelect={g.handlePoolDateSelect as unknown as ComponentProps<typeof AssetsView>['onPoolDateSelect']}
      groupBy={g.activeGroupBy}
      onGroupByChange={g.setActiveGroupBy}
      categoriesConfig={(g.categoriesConfig ?? g.ownerCfg.config.categoriesConfig) as unknown as ComponentProps<typeof AssetsView>['categoriesConfig']}
      assets={g.effectiveAssets as unknown as ComponentProps<typeof AssetsView>['assets']}
      pools={g.rawPools ?? []}
      strictAssetFiltering={g.strictAssetFiltering}
      resolveResourceLabel={g.resolveResourceLabel}
      zoomLevel={g.activeAssetsZoom}
      onZoomChange={g.setActiveAssetsZoom}
      collapsedGroups={g.activeAssetsCollapsed}
      onCollapsedGroupsChange={g.setActiveAssetsCollapsed}
      locationProvider={g.effectiveLocationProvider}
      renderAssetLocation={g.renderAssetLocation}
      renderPoolLocation={g.renderPoolLocation}
      renderAssetBadges={g.renderAssetBadges}
      onEditAssets={g.ownerCfg.isOwner ? () => g.ownerCfg.openConfigToTab('assets') : undefined}
      onRequestAsset={g.canRequestAsset ? () => g.setAssetRequestOpen(true) : undefined}
      approvalsConfig={g.ownerCfg.config.approvals}
      onApprovalAction={g.onApprovalAction as unknown as ComponentProps<typeof AssetsView>['onApprovalAction']}
      label={g.assetsLabel}
      dayWindow={g.cal.dayWindow}
    />
  ),
});

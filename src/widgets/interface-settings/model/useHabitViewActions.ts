import { useTranslation } from 'react-i18next';
import { FaListCheck, FaTableCellsLarge } from 'react-icons/fa6';
import { useSettingsStore } from '@entities/settings';
import { type DrawerAction } from '@shared/ui';

function useHabitViewActions() {
	const { t } = useTranslation();
	const settings = useSettingsStore((s) => s.settings);
	const settingsDispatch = useSettingsStore((s) => s.settingsDispatch);

	const isListView = settings.habitView === 'list';

	const habitViewActions: DrawerAction[] = [
		{
			icon: FaTableCellsLarge,
			label: t('menu.appearance.habitView.grid'),
			indicator: { type: !isListView ? 'checkmark' : 'none' },
			onClick: () => settingsDispatch({
				type: 'updateSettings',
				payload: { habitView: 'grid' }
			})
		},
		{
			icon: FaListCheck,
			label: t('menu.appearance.habitView.list'),
			indicator: { type: isListView ? 'checkmark' : 'none' },
			onClick: () => settingsDispatch({
				type: 'updateSettings',
				payload: { habitView: 'list' }
			})
		}
	];

	return {
		habitViewActions
	};
}

export default useHabitViewActions;

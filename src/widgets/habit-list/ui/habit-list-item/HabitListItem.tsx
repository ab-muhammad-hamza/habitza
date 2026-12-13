import { memo, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router';
import { motion } from 'framer-motion';
import { getCardMotionProps } from '../../model/animations';
import { useHabitActions } from '../../model/useHabitActions';
import { useHabitLongPress } from '../../model/useHabitLongPress';
import { getHabitStats } from '@widgets/habit-list/lib/getHabitStats';
import { RestoreHabit } from '@features/restore-habit';
import { UpdateHabitProgress } from '@features/update-habit-progress';
import { getCompletedDatesSet, HabitCard, type Habit } from '@entities/habit';
import { useSettingsStore } from '@entities/settings';
import type { ColorVariants } from '@shared/lib/theme';
import { getModalPath } from '@shared/lib/router';
import { formatDate } from '@shared/lib/date-time';
import { Calendar, CompactCalendar } from '@shared/ui';

interface HabitListItemProps {
	habit: Habit;
	index: number;
	colorVariants: ColorVariants;
	isArchive: boolean;
}

const HabitListItem = memo((props: HabitListItemProps) => {
	const {
		habit,
		index,
		colorVariants,
		isArchive
	} = props;

	const navigate = useNavigate();
	const settings = useSettingsStore((s) => s.settings);
	const habitStats = useMemo(() => getHabitStats(habit), [habit]);
	const { openHabitContextMenu } = useHabitActions();

	const handleOpenContextMenu = useCallback((cardElement: HTMLElement, x: number, y: number) => {
		if (isArchive) return;
		openHabitContextMenu({
			habit,
			habitStats,
			colorVariants,
			cardElement
		}, x, y);
	}, [isArchive, habit, habitStats, colorVariants, openHabitContextMenu]);

	const { longPressBind, consumeLongPress, isLongPressedRef } = useHabitLongPress({
		enabled: !isArchive,
		onLongPress: handleOpenContextMenu
	});

	const handleClick = useCallback(() => {
		if (consumeLongPress()) return;
		if (isArchive) return;
		navigate(getModalPath('SUB_HABITS'), {
			state: {
				modalTitle: habit.title,
				habitId: habit.id,
				date: formatDate(new Date())
			}
		});
	}, [consumeLongPress, isArchive, habit, navigate]);

	const handleContextMenu = useCallback((e: React.MouseEvent) => {
		e.preventDefault();
		if (isLongPressedRef.current) return;
		handleOpenContextMenu(e.currentTarget as HTMLElement, e.clientX, e.clientY);
	}, [handleOpenContextMenu, isLongPressedRef]);

	const headerAction = isArchive
		? <RestoreHabit habitId={habit.id} />
		: <UpdateHabitProgress habit={habit} />;

	const calendarProps = {
		highlightToday: settings.calendarHighlightToday,
		showDayNames: settings.calendarShowDayNames,
		showDayNumbers: settings.calendarShowDayNumbers,
		getCompletedDates: (days: string[]) => (
			getCompletedDatesSet(habit.completedDays, habit.subHabits?.length ?? 0, ...days)
		)
	};

	const calendar = !isArchive
		? settings.calendarView === 'compact'
			? <CompactCalendar {...calendarProps} />
			: <Calendar {...calendarProps} />
		: undefined;

	return (
		<motion.li
			key={habit.id}
			whileTap={{
				filter: 'brightness(0.8)',
				scale: 0.98,
				transition: { duration: 0.1 }
			}}
			{...getCardMotionProps(index)}
		>
			<HabitCard
				{...longPressBind()}
				habit={habit}
				headerAction={headerAction}
				colorVariants={colorVariants}
				currentStreak={isArchive ? undefined : habitStats.currentStreak}
				content={calendar}
				onClick={handleClick}
				onContextMenu={handleContextMenu}
			/>
		</motion.li>
	);
});

export default HabitListItem;

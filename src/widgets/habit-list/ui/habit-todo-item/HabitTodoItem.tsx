import styles from './HabitTodoItem.module.css';
import { memo, useCallback, useMemo, type CSSProperties } from 'react';
import clsx from 'clsx';
import { AnimatePresence, motion } from 'framer-motion';
import { Icon } from '@iconify/react';
import { FaCheck, FaChevronDown } from 'react-icons/fa';
import { useTranslation } from 'react-i18next';
import { getCardMotionProps } from '../../model/animations';
import { useHabitActions } from '../../model/useHabitActions';
import { useHabitLongPress } from '../../model/useHabitLongPress';
import { getHabitStats } from '@widgets/habit-list/lib/getHabitStats';
import {
	getTodayProgress,
	HABIT_ICONS_MAP,
	useHabitsStore,
	type Habit
} from '@entities/habit';
import { useSettingsStore } from '@entities/settings';
import type { ColorVariants } from '@shared/lib/theme';

interface HabitTodoItemProps {
	habit: Habit;
	index: number;
	colorVariants: ColorVariants;
}

const HabitTodoItem = memo((props: HabitTodoItemProps) => {
	const { habit, index, colorVariants } = props;
	const { t } = useTranslation();

	const habitsDispatch = useHabitsStore((s) => s.habitsDispatch);
	const collapsedHabitIds = useSettingsStore((s) => s.settings.collapsedHabitIds);
	const settingsDispatch = useSettingsStore((s) => s.settingsDispatch);
	const { openHabitContextMenu } = useHabitActions();

	const habitStats = useMemo(() => getHabitStats(habit), [habit]);
	const { today, completed, total, isCompleted } = getTodayProgress(habit);

	const subHabits = habit.subHabits ?? [];
	const hasSubHabits = subHabits.length > 0;
	const isCollapsed = hasSubHabits && (collapsedHabitIds ?? []).includes(habit.id);

	const completedSubIds = useMemo(() => {
		const todayEntry = habit.completedDays.find((d) => d.date === today);
		return new Set(todayEntry?.completedSubHabitIds ?? []);
	}, [habit.completedDays, today]);

	const iconName = HABIT_ICONS_MAP[habit.iconTitle]?.icon ?? habit.iconTitle;

	const style = {
		'--habit-color-base': colorVariants.baseColor,
		'--habit-color-dark': colorVariants.darkenedColor,
		'--habit-color-soft': colorVariants.softenedColor,
		...colorVariants.style
	} as CSSProperties;

	const handleToggleTask = useCallback((e: React.MouseEvent) => {
		e.stopPropagation();

		try {
			navigator?.vibrate(!isCompleted ? [10, 10, 10, 10, 10] : 10);
		} catch {
			// Vibration not supported
		}

		habitsDispatch({
			type: 'updateProgress',
			payload: {
				habitId: habit.id,
				isLongPress: !isCompleted
			}
		});
	}, [habit.id, habitsDispatch, isCompleted]);

	const handleOpenContextMenu = useCallback((cardElement: HTMLElement, x: number, y: number) => {
		openHabitContextMenu({
			habit,
			habitStats,
			colorVariants,
			cardElement
		}, x, y);
	}, [colorVariants, habit, habitStats, openHabitContextMenu]);

	const { longPressBind, consumeLongPress, isLongPressedRef } = useHabitLongPress({
		onLongPress: handleOpenContextMenu
	});

	const handleToggleCollapse = useCallback(() => {
		if (consumeLongPress()) return;
		if (!hasSubHabits) return;

		const current = collapsedHabitIds ?? [];
		const nextCollapsed = current.includes(habit.id)
			? current.filter((id) => id !== habit.id)
			: [...current, habit.id];

		settingsDispatch({
			type: 'updateSettings',
			payload: { collapsedHabitIds: nextCollapsed }
		});
	}, [collapsedHabitIds, consumeLongPress, habit.id, hasSubHabits, settingsDispatch]);

	const handleToggleSubHabit = useCallback((subHabitId: string) => {
		try {
			navigator?.vibrate(10);
		} catch {
			// Vibration not supported
		}

		habitsDispatch({
			type: 'toggleSubHabit',
			payload: {
				habitId: habit.id,
				date: today,
				subHabitId
			}
		});
	}, [habit.id, habitsDispatch, today]);

	const handleContextMenu = useCallback((e: React.MouseEvent) => {
		e.preventDefault();
		if (isLongPressedRef.current) return;
		handleOpenContextMenu(e.currentTarget as HTMLElement, e.clientX, e.clientY);
	}, [handleOpenContextMenu, isLongPressedRef]);

	return (
		<motion.li
			key={habit.id}
			{...getCardMotionProps(index)}
		>
			<div
				{...longPressBind()}
				style={style}
				className={clsx('paletteItem', styles.todoCard)}
				onContextMenu={handleContextMenu}
			>
				<div
					className={clsx(styles.taskRow, hasSubHabits && styles.clickable)}
					onClick={hasSubHabits ? handleToggleCollapse : undefined}
				>
					<button
						type='button'
						className={clsx(styles.checkBtn, isCompleted && styles.checked)}
						aria-pressed={isCompleted}
						onPointerDown={(e) => e.stopPropagation()}
						onClick={handleToggleTask}
					>
						{isCompleted && <FaCheck size={13} />}
					</button>

					<div className={styles.iconBadge}>
						<Icon icon={iconName} width={18} height={18} />
					</div>

					<div className={styles.info}>
						<h4 className={clsx(styles.title, isCompleted && styles.titleDone)}>
							{habit.title}
						</h4>

						<div className={styles.meta}>
							<small>
								<span>{t('habits.stats.streak')}</span>
								<strong>: {habitStats.currentStreak}</strong>
							</small>

							{hasSubHabits && (
								<span className={clsx(styles.subCount, isCompleted && styles.subCountDone)}>
									{completed}/{total}
								</span>
							)}
						</div>
					</div>

					{hasSubHabits && (
						<button
							type='button'
							className={clsx(styles.expandBtn, isCollapsed && styles.collapsed)}
							aria-expanded={!isCollapsed}
							onPointerDown={(e) => e.stopPropagation()}
							onClick={(e) => {
								e.stopPropagation();
								handleToggleCollapse();
							}}
						>
							<FaChevronDown size={12} />
						</button>
					)}
				</div>

				<AnimatePresence initial={false}>
					{hasSubHabits && !isCollapsed && (
						<motion.div
							className={styles.subTasksWrapper}
							initial={{ height: 0, opacity: 0 }}
							animate={{ height: 'auto', opacity: 1 }}
							exit={{ height: 0, opacity: 0 }}
							transition={{ duration: 0.2, ease: 'easeInOut' }}
						>
							<ul className={styles.subTasksList}>
								{subHabits.map((sub) => {
									const isDone = completedSubIds.has(sub.id);

									return (
										<li key={sub.id}>
											<button
												type='button'
												className={clsx(styles.subTaskRow, isDone && styles.subTaskDone)}
												aria-pressed={isDone}
												onPointerDown={(e) => e.stopPropagation()}
												onClick={() => handleToggleSubHabit(sub.id)}
											>
												<span className={clsx(styles.subCheck, isDone && styles.subChecked)}>
													{isDone && <FaCheck size={10} />}
												</span>
												<span className={styles.subTitle}>{sub.title}</span>
											</button>
										</li>
									);
								})}
							</ul>
						</motion.div>
					)}
				</AnimatePresence>
			</div>
		</motion.li>
	);
});

export default HabitTodoItem;

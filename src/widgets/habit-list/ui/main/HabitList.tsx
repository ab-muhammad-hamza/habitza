import styles from './HabitList.module.css';
import clsx from 'clsx';
import { AnimatePresence } from 'framer-motion';
import HabitListEmpty from '../habit-list-empty/HabitListEmpty';
import HabitListItem from '../habit-list-item/HabitListItem';
import HabitTodoItem from '../habit-todo-item/HabitTodoItem';
import { getHabitColorVariants, useHabitsStore } from '@entities/habit';
import { useSettingsStore } from '@entities/settings';

interface HabitListProps {
	isArchive?: boolean;
}

/**
 * Habit list widget.
 * Supports dual mode: active habits or archived habits.
 */
function HabitList(props: HabitListProps) {
	const {
		isArchive = false
	} = props;

	const habits = useHabitsStore((s) => s.habits);
	const isHabitsReady = useHabitsStore((s) => s._hasHydrated);
	const habitView = useSettingsStore((s) => s.settings.habitView);

	const isListView = !isArchive && habitView === 'list';

	// Filter habits based on mode
	const filteredHabits = habits.filter((h) => isArchive ? h.isArchived : !h.isArchived);

	// 1. Wait until storage initialization completes
	if (!isHabitsReady) {
		return null;
	}

	// 2. Handle empty state
	if (filteredHabits.length === 0) {
		return <HabitListEmpty isArchive={isArchive} />;
	}

	// 3. Render list
	return (
		<ul className={clsx(styles.habitList, isArchive && styles.isArchive, isListView && styles.isList)}>
			<AnimatePresence>
				{filteredHabits.map((habit, index) => (
					isListView ? (
						<HabitTodoItem
							key={habit.id}
							habit={habit}
							index={index}
							colorVariants={getHabitColorVariants(habit)}
						/>
					) : (
						<HabitListItem
							key={habit.id}
							habit={habit}
							index={index}
							colorVariants={getHabitColorVariants(habit)}
							isArchive={isArchive}
						/>
					)
				))}
			</AnimatePresence>
		</ul>
	);
}

export { HabitList };
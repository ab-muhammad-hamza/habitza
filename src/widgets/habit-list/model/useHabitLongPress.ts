import { useCallback, useRef } from 'react';
import { LongPressEventType, useLongPress, type LongPressReactEvents } from 'use-long-press';

interface UseHabitLongPressOptions {
	enabled?: boolean;
	onLongPress: (element: HTMLElement, x: number, y: number) => void;
}

function getEventCoords(event: LongPressReactEvents<Element>) {
	if ('touches' in event && event.touches.length > 0) {
		return {
			x: event.touches[0].clientX,
			y: event.touches[0].clientY
		};
	}

	if ('clientX' in event) {
		return {
			x: event.clientX,
			y: event.clientY
		};
	}

	return { x: 0, y: 0 };
}

function useHabitLongPress(options: UseHabitLongPressOptions) {
	const { enabled = true, onLongPress } = options;

	const isLongPressedRef = useRef(false);
	const targetRef = useRef<HTMLElement | null>(null);
	const coordsRef = useRef({ x: 0, y: 0 });

	const handleLongPress = useCallback(() => {
		if (!enabled || !targetRef.current) return;

		isLongPressedRef.current = true;

		try {
			navigator?.vibrate?.(15);
		} catch {
			// Vibration not supported
		}

		onLongPress(targetRef.current, coordsRef.current.x, coordsRef.current.y);
	}, [enabled, onLongPress]);

	const bind = useLongPress(enabled ? handleLongPress : null, {
		threshold: 450,
		cancelOnMovement: 10,
		detect: LongPressEventType.Pointer,
		filterEvents: (event) => {
			if ('pointerType' in event) {
				return event.pointerType !== 'mouse';
			}
			return true;
		},
		onStart: (event) => {
			targetRef.current = event.currentTarget as HTMLElement;
			coordsRef.current = getEventCoords(event);
		},
		onFinish: () => {
			setTimeout(() => {
				isLongPressedRef.current = false;
			}, 100);
		}
	});

	const consumeLongPress = useCallback(() => {
		if (isLongPressedRef.current) {
			isLongPressedRef.current = false;
			return true;
		}
		return false;
	}, []);

	return {
		longPressBind: bind,
		consumeLongPress,
		isLongPressedRef
	};
}

export { useHabitLongPress };

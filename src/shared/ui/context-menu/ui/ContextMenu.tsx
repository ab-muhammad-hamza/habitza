import styles from './ContextMenu.module.css';
import { createPortal } from 'react-dom';
import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useContextMenuStore } from '../model/store';
import { variants } from '../model/animations';
import { Button } from '@shared/ui';

function ContextMenu() {
	const content = useContextMenuStore((s) => s.content);
	const close = useContextMenuStore((s) => s.close);
	const menuRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		if (!content) return;

		const onKeyDown = (e: KeyboardEvent) => {
			if (e.key === 'Escape') close();
		};

		const onClickOutside = (e: PointerEvent) => {
			if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
				close();
			}
		};

		const onScroll = () => close();

		window.addEventListener('keydown', onKeyDown);
		window.addEventListener('pointerdown', onClickOutside);
		window.addEventListener('scroll', onScroll, true);

		return () => {
			window.removeEventListener('keydown', onKeyDown);
			window.removeEventListener('pointerdown', onClickOutside);
			window.removeEventListener('scroll', onScroll, true);
		};
	}, [content, close]);

	if (!content) return null;

	const menuWidth = 220;
	let left = content.x;
	let top = content.y;

	const overflowX = left + menuWidth + 12 > window.innerWidth;
	const overflowY = top + 48 * content.actions.length + 60 > window.innerHeight;

	if (overflowX) left = window.innerWidth - menuWidth - 12;
	if (overflowY) top = window.innerHeight - 48 * content.actions.length - 60;

	left = Math.max(12, left);
	top = Math.max(12, top);

	return createPortal(
		<AnimatePresence>
			<motion.div
				ref={menuRef}
				key='ctx-menu'
				className={styles.menu}
				style={{ left, top, width: menuWidth }}
				variants={variants}
				initial='initial'
				animate='animate'
				exit='exit'
			>
				{content.title && (
					<div className={styles.title}>{content.title}</div>
				)}
				<ul className={styles.actions} onClick={close}>
					{content.actions.map(({ label, icon: Icon, indicator, ...rest }) => (
						<li key={label}>
							<Button
								className={styles.actionButton}
								indicator={{
									type: indicator?.type ?? 'none',
									style: { color: 'var(--color-secondary)', ...indicator?.style }
								}}
								{...rest}
							>
								{Icon && (
									<span className={styles.actionIcon}>
										<Icon size={16} />
									</span>
								)}
								<span>{label}</span>
							</Button>
						</li>
					))}
				</ul>
			</motion.div>
		</AnimatePresence>,
		document.body
	);
}

export { ContextMenu };

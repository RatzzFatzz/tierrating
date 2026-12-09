import { useDroppable } from "@dnd-kit/react";
import React from "react";
import { cn } from "@/lib/utils";

export default function TierContainerDroppable({
	children,
	id,
	label,
	color,
	disabled,
	classNames,
}: {
	children: React.ReactNode;
	id: string;
	label: string;
	color: string;
	disabled: boolean;
	classNames: string;
}) {
	const { ref, isDropTarget } = useDroppable({
		id: id,
		disabled: disabled,
	});

	const labelRef = React.useRef<HTMLSpanElement>(null);
	const [isLabelRotated, setIsLabelRotated] = React.useState(false);

	React.useLayoutEffect(() => {
		const labelElement = labelRef.current;
		const labelContainer = labelElement?.parentElement;
		if (!labelElement || !labelContainer) return;

		// Rotate labels that don't fit into the label column (e.g. long tier names or status buckets)
		const measureLabel = () => setIsLabelRotated(labelElement.scrollWidth > labelContainer.clientWidth);
		measureLabel();
		// Re-measure once the webfont is loaded, as fallback font metrics can differ
		document.fonts.ready.then(measureLabel);
	}, [label]);

	return (
		<div
			ref={ref}
			className={cn(
				"grid grid-cols-[auto_1fr]",
				"overflow-hidden border border-border/60 bg-card/60 backdrop-blur-sm",
				isDropTarget ? `ring-2 ring-accent` : "",
				classNames
			)}
		>
			<div
				className={"flex items-center justify-center w-16 py-2 text-shadow-white font-bold text-xl [container-type:size]"}
				style={{ backgroundColor: `${color}` }}
			>
				<span ref={labelRef} className={cn("shrink-0 whitespace-nowrap", isLabelRotated && "-rotate-90 truncate max-w-[100cqh]")}>
					{label}
				</span>
			</div>
			{/* min-h-40 equals the height of a row with a single entry (entry h-36 + p-2), so empty rows match filled ones */}
			<div className={"min-h-40 bg-background/50 p-2 flex flex-wrap gap-2"}>{children}</div>
		</div>
	);
}

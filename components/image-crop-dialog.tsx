"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import { CropIcon, LoaderCircleIcon, RotateCcwIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";

const VIEWPORT_SIZE = 288;
const OUTPUT_SIZE = 800;
const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];

export function imageUploadError(file: File): string | null {
	if (!ACCEPTED_TYPES.includes(file.type)) {
		return "Choose a JPEG, PNG, or WebP image.";
	}

	if (file.size > 10 * 1024 * 1024) {
		return "The image must be 10 MB or smaller.";
	}

	return null;
}

type Props = {
	file: File;
	title?: string;
	onCancel: () => void;
	onCrop: (file: File) => void | Promise<void>;
};

type Point = { x: number; y: number };
type Size = { width: number; height: number };

export default function ImageCropDialog({
	file,
	title = "Crop image",
	onCancel,
	onCrop,
}: Props) {
	const sourceUrl = useMemo(() => URL.createObjectURL(file), [file]);
	const imageElement = useRef<HTMLImageElement | null>(null);
	const drag = useRef<{ pointer: Point; offset: Point } | undefined>(undefined);
	const revocationTimers = useRef(new Map<string, number>());

	const [natural, setNatural] = useState<Size>();
	const [zoom, setZoom] = useState(1);
	const [offset, setOffset] = useState<Point>({ x: 0, y: 0 });
	const [loadError, setLoadError] = useState<string>();
	const [cropping, setCropping] = useState(false);

	useEffect(() => {
		const timers = revocationTimers.current;

		// React Strict Mode runs setup -> cleanup -> setup in development.
		// Cancel a pending cleanup for this same URL so the second setup never
		// tries to load a blob URL that the first cleanup already revoked.
		const pendingRevocation = timers.get(sourceUrl);
		if (pendingRevocation !== undefined) {
			window.clearTimeout(pendingRevocation);
			timers.delete(sourceUrl);
		}

		const source = new window.Image();
		source.onload = () => {
			imageElement.current = source;
			setNatural({ width: source.naturalWidth, height: source.naturalHeight });
		};
		source.onerror = () => setLoadError("This image could not be opened.");
		source.src = sourceUrl;

		return () => {
			source.onload = null;
			source.onerror = null;

			const timer = window.setTimeout(() => {
				URL.revokeObjectURL(sourceUrl);
				timers.delete(sourceUrl);
			}, 0);

			timers.set(sourceUrl, timer);
		};
	}, [sourceUrl]);

	const baseScale = natural
		? Math.max(
				VIEWPORT_SIZE / natural.width,
				VIEWPORT_SIZE / natural.height,
			)
		: 1;
	const scale = baseScale * zoom;
	const rendered = natural
		? { width: natural.width * scale, height: natural.height * scale }
		: { width: VIEWPORT_SIZE, height: VIEWPORT_SIZE };

	const clampOffset = (point: Point, nextZoom = zoom): Point => {
		if (!natural) return { x: 0, y: 0 };

		const nextScale = baseScale * nextZoom;
		const maxX = Math.max(
			0,
			(natural.width * nextScale - VIEWPORT_SIZE) / 2,
		);
		const maxY = Math.max(
			0,
			(natural.height * nextScale - VIEWPORT_SIZE) / 2,
		);

		return {
			x: Math.max(-maxX, Math.min(maxX, point.x)),
			y: Math.max(-maxY, Math.min(maxY, point.y)),
		};
	};

	const reset = () => {
		setZoom(1);
		setOffset({ x: 0, y: 0 });
	};

	const crop = async () => {
		const source = imageElement.current;

		if (!source || !natural) return;

		setCropping(true);

		try {
			const canvas = document.createElement("canvas");
			canvas.width = OUTPUT_SIZE;
			canvas.height = OUTPUT_SIZE;

			const context = canvas.getContext("2d");

			if (!context) throw new Error("Image cropping is unavailable.");

			const left = (VIEWPORT_SIZE - rendered.width) / 2 + offset.x;
			const top = (VIEWPORT_SIZE - rendered.height) / 2 + offset.y;
			const sourceX = -left / scale;
			const sourceY = -top / scale;
			const sourceSize = VIEWPORT_SIZE / scale;

			context.drawImage(
				source,
				sourceX,
				sourceY,
				sourceSize,
				sourceSize,
				0,
				0,
				OUTPUT_SIZE,
				OUTPUT_SIZE,
			);

			const mimeType = ACCEPTED_TYPES.includes(file.type)
				? file.type
				: "image/jpeg";
			const blob = await new Promise<Blob>((resolve, reject) => {
				canvas.toBlob(
					(value) =>
						value ? resolve(value) : reject(new Error("Cropping failed.")),
					mimeType,
					0.9,
				);
			});

			await onCrop(
				new File([blob], file.name, {
					type: mimeType,
					lastModified: Date.now(),
				}),
			);
		} catch (error) {
			// Upload hooks already render API failures and leave the cropper
			// open for retry. Only surface failures produced by the canvas.
			if (
				error instanceof Error &&
				["Cropping failed.", "Image cropping is unavailable."].includes(
					error.message,
				)
			) {
				setLoadError(error.message);
			}
		} finally {
			setCropping(false);
		}
	};

	return (
		<Dialog open onOpenChange={(open) => !open && !cropping && onCancel()}>
			<DialogContent className="sm:max-w-md">
				<DialogHeader>
					<DialogTitle>{title}</DialogTitle>
					<DialogDescription>
						Drag the image into position, then zoom until the square contains
						exactly what you want to keep.
					</DialogDescription>
				</DialogHeader>

				{loadError ? (
					<div className="border-destructive/30 bg-destructive/5 text-destructive rounded-lg border p-4 text-sm">
						{loadError}
					</div>
				) : (
					<>
						<div
							className="bg-muted relative mx-auto size-72 touch-none cursor-grab overflow-hidden rounded-xl ring-1 ring-foreground/15 active:cursor-grabbing"
							onPointerDown={(event) => {
								event.currentTarget.setPointerCapture(event.pointerId);
								drag.current = {
									pointer: { x: event.clientX, y: event.clientY },
									offset,
								};
							}}
							onPointerMove={(event) => {
								if (!drag.current) return;

								setOffset(
									clampOffset({
										x:
											drag.current.offset.x +
											event.clientX -
											drag.current.pointer.x,
										y:
											drag.current.offset.y +
											event.clientY -
											drag.current.pointer.y,
									}),
								);
							}}
							onPointerUp={(event) => {
								event.currentTarget.releasePointerCapture(event.pointerId);
								drag.current = undefined;
							}}
							onPointerCancel={() => {
								drag.current = undefined;
							}}
						>
							{natural ? (
								<Image
									unoptimized
									draggable={false}
									src={sourceUrl}
									alt="Crop preview"
									width={natural.width}
									height={natural.height}
									className="pointer-events-none absolute max-w-none select-none"
									style={{
										width: rendered.width,
										height: rendered.height,
										left: (VIEWPORT_SIZE - rendered.width) / 2 + offset.x,
										top: (VIEWPORT_SIZE - rendered.height) / 2 + offset.y,
									}}
								/>
							) : (
								<div className="flex size-full items-center justify-center">
									<LoaderCircleIcon className="text-muted-foreground animate-spin" />
								</div>
							)}
							<div className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3 opacity-35 [&>*]:border-white/70">
								<div className="border-r border-b" />
								<div className="border-r border-b" />
								<div className="border-b" />
								<div className="border-r border-b" />
								<div className="border-r border-b" />
								<div className="border-b" />
								<div className="border-r" />
								<div className="border-r" />
								<div />
							</div>
						</div>

						<div className="space-y-2">
							<div className="flex items-center justify-between gap-3">
								<Label htmlFor="crop-zoom">Zoom</Label>
								<span className="text-muted-foreground text-xs">
									{Math.round(zoom * 100)}%
								</span>
							</div>
							<input
								id="crop-zoom"
								type="range"
								min="1"
								max="3"
								step="0.01"
								value={zoom}
								className="accent-primary w-full"
								onChange={(event) => {
									const nextZoom = Number(event.currentTarget.value);
									setZoom(nextZoom);
									setOffset((current) => clampOffset(current, nextZoom));
								}}
							/>
						</div>
					</>
				)}

				<DialogFooter>
					<Button type="button" variant="outline" onClick={onCancel} disabled={cropping}>
						Cancel
					</Button>
					<Button type="button" variant="ghost" onClick={reset} disabled={cropping || !natural}>
						<RotateCcwIcon />
						Reset
					</Button>
					<Button type="button" onClick={crop} disabled={cropping || !natural || !!loadError}>
						{cropping ? <LoaderCircleIcon className="animate-spin" /> : <CropIcon />}
						{cropping ? "Cropping..." : "Use cropped image"}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}

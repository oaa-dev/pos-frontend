"use client";

import { useRef, useState } from "react";
import { CameraIcon, LoaderCircleIcon, StoreIcon, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import ImageCropDialog, { imageUploadError } from "@/components/image-crop-dialog";

type Props = {
	name: string;
	logoUrl?: string | null;
	uploading?: boolean;
	removing?: boolean;
	onUpload: (file: File) => void;
	onRemove: () => void;
};

/**
 * The store logo picker.
 *
 * Extracted so the Settings screen (`/store`, the owner's own) and the Stores
 * screen (`/stores/{store}`, the operator's) crop and validate identically —
 * the two paths hit different endpoints but the interaction is the same, and
 * the crop step is easy to leave out of a second copy.
 */
export default function StoreLogoField({
	name,
	logoUrl,
	uploading = false,
	removing = false,
	onUpload,
	onRemove,
}: Props) {
	const input = useRef<HTMLInputElement>(null);
	const [cropSource, setCropSource] = useState<File>();

	const pending = uploading || removing;

	return (
		<>
			<div className="bg-muted/20 flex flex-col gap-4 rounded-lg border p-4 sm:flex-row sm:items-center">
				<Avatar className="size-24 rounded-xl">
					{logoUrl ? (
						<AvatarImage src={logoUrl} alt={name} className="rounded-xl" />
					) : null}
					<AvatarFallback className="rounded-xl">
						<StoreIcon className="size-9" />
					</AvatarFallback>
				</Avatar>

				<div className="space-y-2">
					<div>
						<p className="text-sm font-medium">Store logo</p>
						<p className="text-muted-foreground text-xs">
							JPEG, PNG, or WebP — maximum 10 MB
						</p>
					</div>

					<div className="flex flex-wrap gap-2">
						<input
							ref={input}
							type="file"
							accept="image/jpeg,image/png,image/webp"
							className="sr-only"
							onChange={(event) => {
								const file = event.currentTarget.files?.[0];
								// Cleared so picking the same file twice still fires.
								event.currentTarget.value = "";

								if (!file) return;

								const error = imageUploadError(file);

								if (error) {
									toast.error(error);

									return;
								}

								setCropSource(file);
							}}
						/>

						<Button
							type="button"
							variant="outline"
							size="sm"
							disabled={pending}
							onClick={() => input.current?.click()}
						>
							{uploading ? (
								<LoaderCircleIcon className="animate-spin" />
							) : (
								<CameraIcon />
							)}
							{logoUrl ? "Replace logo" : "Upload logo"}
						</Button>

						{logoUrl ? (
							<Button
								type="button"
								variant="ghost"
								size="sm"
								disabled={pending}
								onClick={onRemove}
							>
								<Trash2 />
								Remove
							</Button>
						) : null}
					</div>
				</div>
			</div>

			{cropSource ? (
				<ImageCropDialog
					file={cropSource}
					title="Crop store logo"
					onCancel={() => setCropSource(undefined)}
					onCrop={(file) => {
						setCropSource(undefined);
						onUpload(file);
					}}
				/>
			) : null}
		</>
	);
}

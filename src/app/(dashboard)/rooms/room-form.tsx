"use client";

import { useActionState } from "react";
import { fieldClassName, FormActions, FormError, FormField } from "@/components/ui/Form";
import { SurfaceCard } from "@/components/ui/SurfaceCard";
import { satangToBaht } from "@/lib/format";
import { th } from "@/lib/i18n/th";
import { createRoomAction, updateRoomAction } from "./actions";
import { FileUploadInput } from "@/components/ui/FileUploadInput";

type RoomValues = {
  number: string;
  floor: number;
  monthlyRent: number;
  coverImageUrl: string | null;
};

export function RoomForm({ room }: { room?: RoomValues & { id: string } }) {
  const action = room
    ? updateRoomAction.bind(null, room.id)
    : createRoomAction;
  const [state, formAction] = useActionState(action, undefined);

  return (
    <SurfaceCard className="max-w-xl space-y-4">
      <h1 className="text-[18px] font-semibold">{room ? th.crud.editRoom : th.crud.addRoom}</h1>
      <FormError message={state?.error} />
      <form action={formAction} className="space-y-4">
        <FormField id="number" label={th.crud.roomNumber}>
          <input id="number" name="number" required defaultValue={room?.number} className={fieldClassName} />
        </FormField>
        <FormField id="floor" label={th.crud.floor}>
          <input
            id="floor"
            name="floor"
            type="number"
            min={1}
            required
            defaultValue={room?.floor ?? 1}
            className={fieldClassName}
          />
        </FormField>
        <FormField id="monthlyRentBaht" label={th.crud.monthlyRent}>
          <input
            id="monthlyRentBaht"
            name="monthlyRentBaht"
            type="number"
            min={1}
            required
            defaultValue={room ? satangToBaht(room.monthlyRent) : 3500}
            className={fieldClassName}
          />
        </FormField>
        <FormField label={th.crud.coverImageUrl}>
          <FileUploadInput
            name="coverImageUrl"
            defaultValue={room?.coverImageUrl}
            previewShape="wide"
          />
        </FormField>
        <FormActions cancelHref={room ? `/rooms/${room.id}` : "/rooms"} submitLabel={th.save} />
      </form>
    </SurfaceCard>
  );
}

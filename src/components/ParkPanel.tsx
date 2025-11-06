import React from "react";
import { useMutation, useQuery } from "@apollo/client";
import { GET_PARK } from "../graphql/queries";
import { DELETE_PARK } from "../graphql/mutations";
import type { Skatepark } from "../types";
import { CommentsBlock } from "./CommentsBlock";

type Props = { id: string | null; onClose: () => void };

export const ParkPanel: React.FC<Props> = ({ id, onClose }) => {
  const variables = React.useMemo(() => ({ id }), [id]);
console.log("📤 Sending GET_PARK variables →", variables);
console.log("📄 Query text:", GET_PARK.loc?.source.body);


const { data, loading, error, refetch } = useQuery<{ skatepark: Skatepark }>(
  GET_PARK,
  {
    skip: !id,
    variables,
    fetchPolicy: "network-only",
    nextFetchPolicy: "cache-first",
    onError: (err) => console.error("❌ GraphQL error:", err),
  }
);




  const [delPark] = useMutation(DELETE_PARK, {
    variables: { id },
    onCompleted: onClose,
  });

  const park = data?.skatepark ?? null;

  if (!id) return null;

  return (
    <div className="fixed right-3 top-3 bottom-3 w-[380px] bg-white shadow-2xl border rounded-2xl z-40 flex flex-col">
      <div className="p-4 border-b flex items-start justify-between">
        <div>
          <div className="text-base font-semibold">
            {loading ? "Loading…" : park?.name || "Unnamed skatepark"}
          </div>
          <div className="text-xs text-gray-500">
            {loading ? "Fetching data…" : park?.address ?? ""}
          </div>
          {error && (
            <div className="mt-1 text-xs text-red-600">
              Failed to load park details.
            </div>
          )}
        </div>
        <div className="flex gap-2">
          {/* <button
            className="px-2 py-1 text-red-600 border border-red-300 rounded-lg hover:bg-red-50 disabled:opacity-50"
            onClick={() => delPark()}
            disabled={!park || loading}
          >
            Delete
          </button> */}
          <button className="px-2 py-1 border rounded-lg hover:bg-gray-50" onClick={onClose}>
            Close
          </button>
        </div>
      </div>

      <div className="p-4 space-y-4 overflow-auto">
        {park?.imageUrl && (
          <img
            src={park.imageUrl}
            className="rounded-xl w-full aspect-[16/9] object-cover"
            alt="park"
          />
        )}

        <div>
          <div className="font-medium mb-1">Location</div>
          {loading ? (
            <div className="text-sm text-gray-400">Loading location…</div>
          ) : park ? (
            <div className="text-sm text-gray-600">
              lat: {park.location.lat} • lng: {park.location.lng}
            </div>
          ) : (
            <div className="text-sm text-gray-400">No location data.</div>
          )}
        </div>

        <div>
          <div className="font-medium mb-2">Reviews</div>
          {loading && <div className="text-sm text-gray-400">Loading reviews…</div>}
          {park && <CommentsBlock parkId={park._id} onChanged={refetch} />}
          {!loading && !park && (
            <div className="text-sm text-gray-400">No park found for this id.</div>
          )}
        </div>
      </div>
    </div>
  );
};

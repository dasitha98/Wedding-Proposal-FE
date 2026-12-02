import { resolveMediaUrl } from '../../core/api/apiClient';
import type { BackendProfileSummary } from './BackendProfileSummary';
import type { ProfileSummary } from './ProfileSummary';

export function toProfileSummary(backend: BackendProfileSummary): ProfileSummary {
  return {
    id: backend.id,
    name: `${backend.firstName} ${backend.lastName}`.trim(),
    age: backend.age,
    photo: backend.photo ? resolveMediaUrl(backend.photo) : null,
    city: backend.city,
    lastActiveLabel: backend.lastActiveLabel,
    isGold: backend.isGold,
    isOnline: backend.isOnline,
  };
}

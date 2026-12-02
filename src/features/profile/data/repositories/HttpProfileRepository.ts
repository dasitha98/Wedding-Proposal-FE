import { getDispatch } from '../../../../app/store/storeRef';
import { resolveMediaUrl, toRelativeMediaUrl } from '../../../../core/api/apiClient';
import {
  profileHttpApi,
  type BackendProfileResponse,
  type BackendUpdateProfileRequest,
} from '../api/profileHttpApi';
import type { Profile } from '../../domain/entities/Profile';
import type { MyProfileUpdateInput, ProfileRepository } from '../../domain/repositories/ProfileRepository';

function toProfile(response: BackendProfileResponse): Profile {
  return {
    id: response.id,
    firstName: response.firstName,
    lastName: response.lastName,
    photos: response.photos.map((photo) => ({ ...photo, uri: resolveMediaUrl(photo.uri) })),
    age: response.age,
    city: response.city,
    lastActiveLabel: response.lastActiveLabel,
    isOnline: response.isOnline,
    isBlocked: response.isBlocked,
    managedBy: response.managedBy,
    isFavourite: response.isFavourite,
    relationshipStatus: response.relationshipStatus,
    basicInfo: response.basicInfo,
    education: response.education,
    profession: response.profession,
    residency: response.residency,
    family: {
      fatherOccupation: response.family.fatherOccupation ?? undefined,
      motherOccupation: response.family.motherOccupation ?? undefined,
      siblingCount: response.family.siblingCount,
      siblings: response.family.siblings.map((sibling) => ({
        relationship: sibling.relationship,
        maritalStatus: sibling.maritalStatus,
        occupation: sibling.occupation ?? undefined,
      })),
    },
    lifestyle: response.lifestyle,
    assets: response.assets,
    hobbies: response.hobbies,
    interests: response.interests,
    verification: response.verification,
    aboutMe: response.aboutMe ?? undefined,
  };
}

function toUpdateRequest(input: MyProfileUpdateInput): BackendUpdateProfileRequest {
  return {
    firstName: input.firstName,
    lastName: input.lastName,
    managedBy: input.managedBy,
    aboutMe: input.aboutMe,
    hobbies: input.hobbies,
    interests: input.interests,
    photos: input.photos?.map((photo) => ({ ...photo, uri: toRelativeMediaUrl(photo.uri) })),
    basicInfo: input.basicInfo,
    education: input.education,
    profession: input.profession,
    residency: input.residency,
    family: input.family
      ? {
          fatherOccupation: input.family.fatherOccupation,
          motherOccupation: input.family.motherOccupation,
          siblingCount: input.family.siblingCount,
          siblings: input.family.siblings,
        }
      : undefined,
    lifestyle: input.lifestyle,
    assets: input.assets,
  };
}

/**
 * `userId`/`fallbackName` on getMyProfile/updateMyProfile (kept for ProfileRepository
 * interface parity with the old mock) are unused here: the backend identifies "me" from the
 * bearer token, and GET /profiles/me auto-creates a blank profile on first access using the
 * account's own name — no fallbackName round trip needed.
 */
export class HttpProfileRepository implements ProfileRepository {
  async getProfile(profileId: string): Promise<Profile> {
    const response = await getDispatch()(profileHttpApi.endpoints.getProfile.initiate(profileId)).unwrap();
    return toProfile(response);
  }

  async sendRequest(profileId: string): Promise<Profile> {
    const response = await getDispatch()(profileHttpApi.endpoints.sendRequest.initiate(profileId)).unwrap();
    return toProfile(response);
  }

  async cancelRequest(profileId: string): Promise<Profile> {
    const response = await getDispatch()(profileHttpApi.endpoints.cancelRequest.initiate(profileId)).unwrap();
    return toProfile(response);
  }

  async toggleFavourite(profileId: string): Promise<Profile> {
    const response = await getDispatch()(profileHttpApi.endpoints.toggleFavourite.initiate(profileId)).unwrap();
    return toProfile(response);
  }

  async getMyProfile(_userId: string, _fallbackName: string): Promise<Profile> {
    const response = await getDispatch()(profileHttpApi.endpoints.getMyProfile.initiate()).unwrap();
    return toProfile(response);
  }

  async updateMyProfile(_userId: string, input: MyProfileUpdateInput): Promise<Profile> {
    const response = await getDispatch()(
      profileHttpApi.endpoints.updateMyProfile.initiate(toUpdateRequest(input))
    ).unwrap();
    return toProfile(response);
  }
}

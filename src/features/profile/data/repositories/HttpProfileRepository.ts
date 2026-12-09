import { getDispatch } from '../../../../app/store/storeRef';
import { resolveMediaUrl, toRelativeMediaUrl } from '../../../../core/api/apiClient';
import {
  profileHttpApi,
  type BackendFamily,
  type BackendProfileResponse,
  type BackendUpdateProfileRequest,
  type BackendViewedPhoto,
} from '../api/profileHttpApi';
import type { Family } from '../../domain/entities/Family';
import type { Profile, ProfilePhoto } from '../../domain/entities/Profile';
import type { MyProfileUpdateInput, ProfileRepository } from '../../domain/repositories/ProfileRepository';

function toVisiblePhotos(photos: BackendViewedPhoto[]): ProfilePhoto[] {
  return photos.flatMap((photo) =>
    photo.isLocked || photo.uri === null ? [] : [{ uri: resolveMediaUrl(photo.uri), isBlurred: photo.isBlurred }]
  );
}

function toFamily(family: BackendFamily): Family {
  return {
    fatherOccupation: family.fatherOccupation ?? undefined,
    motherOccupation: family.motherOccupation ?? undefined,
    siblingCount: family.siblingCount,
    siblings: family.siblings.map((sibling) => ({
      relationship: sibling.relationship,
      maritalStatus: sibling.maritalStatus,
      occupation: sibling.occupation ?? undefined,
    })),
  };
}

function toProfile(response: BackendProfileResponse): Profile {
  return {
    id: response.id,
    firstName: response.firstName,
    lastName: response.lastName,
    photos: toVisiblePhotos(response.photos),
    lockedPhotoCount: response.photos.filter((photo) => photo.isLocked).length,
    isGold: response.isGold,
    contactPhoneNumber: response.contactPhoneNumber,
    showContactToConnections: response.showContactToConnections,
    access: response.access,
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
    family: response.family ? toFamily(response.family) : null,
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
    contact: input.contact,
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

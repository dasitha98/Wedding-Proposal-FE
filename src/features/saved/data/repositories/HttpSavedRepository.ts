import { getDispatch } from '../../../../app/store/storeRef';
import { toProfileSummary } from '../../../../shared/types/toProfileSummary';
import type { ProfileSummary } from '../../../../shared/types/ProfileSummary';
import type { SavedRepository } from '../../domain/repositories/SavedRepository';
import { savedHttpApi } from '../api/savedHttpApi';

export class HttpSavedRepository implements SavedRepository {
  async getFavourites(): Promise<ProfileSummary[]> {
    const favourites = await getDispatch()(savedHttpApi.endpoints.getFavourites.initiate()).unwrap();
    return favourites.map(toProfileSummary);
  }

  async removeFavourite(profileId: string): Promise<void> {
    await getDispatch()(savedHttpApi.endpoints.removeFavourite.initiate(profileId)).unwrap();
  }
}

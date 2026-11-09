import {describeNowcast} from './nowcastRadar.mjs';

/** Radar was already disabled pending verification. Keep the same view without
 * constructing a Supabase client or making backend requests after disconnection. */
export function useRadarNowcast() {
  const view = describeNowcast(undefined, undefined, Date.now());
  return {...view, text:'Radar pausad', detail:'Radarhämtningen är pausad i väntan på verifierad driftsättning.'};
}

const PROFILE_MARKER = ' ||event_profile_image:';
const SCHEDULE_MARKER = ' ||event_schedule:';

export function parseEventDescription(rawDescription = '') {
  let remaining = rawDescription || '';
  let schedule = [];
  let profileImage = '';

  const schedIdx = remaining.indexOf(SCHEDULE_MARKER);
  if (schedIdx !== -1) {
    const afterSched = remaining.slice(schedIdx + SCHEDULE_MARKER.length);
    const profIdxInAfter = afterSched.indexOf(PROFILE_MARKER);
    const jsonPart = profIdxInAfter !== -1 ? afterSched.slice(0, profIdxInAfter) : afterSched;
    try {
      const parsed = JSON.parse(jsonPart);
      if (Array.isArray(parsed)) schedule = parsed;
    } catch {
      schedule = [];
    }
    remaining =
      remaining.slice(0, schedIdx) +
      (profIdxInAfter !== -1 ? afterSched.slice(profIdxInAfter) : '');
  }

  const profIdx = remaining.indexOf(PROFILE_MARKER);
  if (profIdx !== -1) {
    profileImage = remaining.slice(profIdx + PROFILE_MARKER.length).trim();
    remaining = remaining.slice(0, profIdx);
  }

  return {
    description: remaining.trim(),
    profileImage,
    schedule
  };
}

export function buildEventDescription({ description = '', profileImage = '', schedule = [] }) {
  let result = (description || '').trim();
  if (profileImage) {
    result += `${PROFILE_MARKER}${profileImage}`;
  }
  const cleanSchedule = (schedule || []).filter((item) => item?.title?.trim() || item?.time?.trim());
  if (cleanSchedule.length > 0) {
    result += `${SCHEDULE_MARKER}${JSON.stringify(cleanSchedule)}`;
  }
  return result;
}


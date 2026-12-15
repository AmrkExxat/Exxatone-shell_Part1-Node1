import { ArrowRight, Building2, Sparkles } from 'lucide-react';
import { useNavigate, useParams } from 'react-router';
import leoMark from '../../../assets/site-configuration/leo-union.png';
import { profileBtnOutline, profileBtnPrimary } from '../site-configuration/site-profile/profileUi';

export function ProfileDetailsPage() {
  const { siteId = '' } = useParams<{ siteId: string }>();
  const navigate = useNavigate();

  return (
    <div className="pb-10">
      <h1 className="text-[20px] font-semibold leading-7 text-[#101828]">Profile Details</h1>
      <div className="mt-4 flex max-w-3xl flex-col gap-4">
        <section className="flex flex-col gap-4 rounded-[16px] border border-[#e4e1e6] bg-white p-5 sm:flex-row sm:items-center">
          <span className="grid size-12 shrink-0 place-items-center rounded-full bg-[#f5f6fc] text-[#3f51b5]">
            <Building2 className="size-6" aria-hidden />
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="flex flex-wrap items-center gap-2 text-[16px] font-semibold leading-6 text-[#101828]">
              Site Profile
              <span className="rounded-[4px] bg-[#f4f4f5] px-1.5 py-px text-[10px] font-medium leading-4 text-[#3f3f46]">Default</span>
            </h2>
            <p className="mt-1 text-[13px] leading-5 text-[#424242]">
              Set up, edit, and preview how your organisation appears to schools, students, and the public. The profile opens on its own page.
            </p>
          </div>
          <button type="button" className={`${profileBtnPrimary} shrink-0 gap-1.5`} onClick={() => navigate(`/site/${siteId}/site-profile`)}>
            Visit Site Profile
            <ArrowRight className="size-4" aria-hidden />
          </button>
        </section>

        <section className="flex flex-col gap-4 rounded-[16px] border border-[#e4e1e6] bg-white p-5 sm:flex-row sm:items-center">
          <span className="grid size-12 shrink-0 place-items-center rounded-full bg-[#f3f0ff]">
            <img src={leoMark} alt="" className="size-7" />
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="flex flex-wrap items-center gap-2 text-[16px] font-semibold leading-6 text-[#101828]">
              Build with Leo
              <span className="inline-flex items-center gap-0.5 rounded-[4px] bg-[#eee8ff] px-1.5 py-px text-[10px] font-medium leading-4 text-[#4c1d95]">
                <Sparkles className="size-2.5" aria-hidden />
                Beta
              </span>
            </h2>
            <p className="mt-1 text-[13px] leading-5 text-[#424242]">
              Start from your website, EIN, About us and locations. Leo drafts the rest of the profile for you to review.
            </p>
          </div>
          <button type="button" className={`${profileBtnOutline} shrink-0 gap-1.5`} onClick={() => navigate(`/site/${siteId}/site-profile/build`)}>
            Build with Leo
            <ArrowRight className="size-4" aria-hidden />
          </button>
        </section>
      </div>
    </div>
  );
}

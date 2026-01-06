import { getCompanion, checkLearningPermissions } from "@/lib/actions/companion.actions";
import { currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { getSubjectColor } from "@/lib/utils";
import Image from "next/image";
import CompanionComponent from "@/components/CompanionComponent";
import Link from "next/link";

interface CompanionSessionPageProps {
    params: Promise<{ id: string }>;
}

const CompanionSession = async ({ params }: CompanionSessionPageProps) => {
    const { id } = await params;
    const companion = await getCompanion(id);
    const user = await currentUser();

    const { name, subject, title, topic, duration, difficulty_level } = companion;

    if (!user) redirect('/sign-in');
    if (!name) redirect('/companions')

    // Check if user has permission to access this difficulty level
    const hasPermission = await checkLearningPermissions(difficulty_level);

    return (
        <main>
            <article className="flex rounded-border justify-between p-6 max-md:flex-col">
                <div className="flex items-center gap-2">
                    <div className="size-[72px] flex items-center justify-center rounded-lg max-md:hidden" style={{ backgroundColor: getSubjectColor(subject) }}>
                        <Image src={`/icons/${subject}.svg`} alt={subject} width={35} height={35} />
                    </div>

                    <div className="flex flex-col gap-2">
                        <div className="flex items-center gap-2">
                            <p className="font-bold text-2xl">
                                {name}
                            </p>
                            <div className="subject-badge max-sm:hidden">
                                {subject}
                            </div>
                            {difficulty_level && difficulty_level !== 'basic' && (
                                <div className="px-3 py-1 rounded-full text-xs font-semibold capitalize" style={{ backgroundColor: '#FFDA6E' }}>
                                    {difficulty_level}
                                </div>
                            )}
                        </div>
                        <p className="text-lg">{topic}</p>
                    </div>
                </div>
                <div className="items-start text-2xl max-md:hidden">
                    {duration} minutes
                </div>
            </article>

            {!hasPermission ? (
                <article className="companion-limit mt-8">
                    <Image src="/images/limit.svg" alt="Subscription required" width={360} height={230} />
                    <div className="cta-badge">
                        Premium Content
                    </div>
                    <h1>Subscription Required</h1>
                    <p>This is {difficulty_level} level content. Upgrade to Pro to access intermediate and advanced learning sessions.</p>
                    <Link href="/subscription" className="btn-primary w-full justify-center" >
                        Upgrade to Pro
                    </Link>
                </article>
            ) : (
                <CompanionComponent
                    {...companion}
                    companionId={id}
                    userName={user.firstName!}
                    userImage={user.imageUrl!}
                    difficulty_level={difficulty_level}
                />
            )}
        </main>
    )
}

export default CompanionSession

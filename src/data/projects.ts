// Project pages. One entry per project, in homepage order.
// Each page: hero (something visual) -> the eye -> intro line -> blocks of media + caption.
// Media paths are under public/. Captions are a list of paragraphs.
// Text was copied from verytheory.com (2026-12-12); PentestTools' first part follows the Figma page.

export interface Media {
    type: "image" | "video";
    src: string;
    alt?: string;
}
export interface Block {
    media: Media[];
    caption: string[];
}
export interface Project {
    slug: string;
    title: string;
    /** Shown under the cursor on the homepage listing. */
    image?: string;
    /** First thing on the page. "art": full-width artwork that may spill into the next section (PentestTools). */
    hero?: { type: "art" | "image" | "video"; src: string };
    intro: string;
    blocks: Block[];
}

// Homepage listing type (also what Sanity returns).
export interface ListedProject {
    title: string;
    slug?: string;
    image?: string;
}

export const projectPages: Project[] = [
    {
        slug: "pentesttools",
        title: "PentestTools",
        image: "/projects/pentesttools.svg",
        hero: { type: "art", src: "/projects/pentesttools/hero.svg" },
        intro: "PentestTools is a romanian cybersecurity company.",
        blocks: [
            {
                media: [{ type: "image", src: "/projects/pentesttools/shield.svg" }],
                caption: [
                    "The shield was staying - that was decided before I arrived. The metaphor wasn't particularly deep and the name left little room for abstraction, but constraints like these are useful. They define the sandbox clearly, and a well-defined sandbox is easier to work in than a blank brief.",
                    "What could change was everything else. The old mark was dense with detail - circuit lines, gradients, the visual shorthand of a mid-2000s tech company trying to look serious. The redraw stripped all of that. Flat geometry, the new palette applied directly to the form, the split reading as a deliberate structural choice rather than a decorative one. Same metaphor, different conviction.",
                ],
            },
            {
                media: [{ type: "image", src: "/projects/pentesttools/color-scale.svg" }],
                caption: [
                    "The competitive landscape in cybersecurity is remarkably uniform - neon greens, dark backgrounds, the visual grammar of we are very serious people. There was an opportunity in that uniformity. I kept the blue, dropped the orange the brand had been using, and introduced a Coral and a Dijon. The intent wasn't to make things pretty. It was to create contrast against a space that had agreed, collectively, to look the same.",
                ],
            },
            {
                media: [{ type: "image", src: "/projects/pentesttools/Typography.png" }],
                caption: [
                    "The typographic scale was indexed against Tailwind's - the system the engineering team was already working in. This meant that a style named in Figma had a direct correspondent in code, and handoffs stopped requiring anyone to translate between design units and development units. Significant friction removed.",
                ],
            },
            {
                media: [{ type: "image", src: "/projects/pentesttools/Semantics.png" }],
                caption: [
                    "For a long time, the design system existed in Figma but didn't fully exist anywhere else. The website and the product ran on different codebases, neither was component-driven, and every decision made in one environment had to be manually reconciled with the other. Figma's native styles weren't enough to manage this properly.",
                    "We needed a more structured tokenization layer and didn't have one - until we did.",
                ],
            },
            {
                media: [{ type: "image", src: "/projects/pentesttools/Comps_light.png" }, { type: "image", src: "/projects/pentesttools/Comps_dark.png" }],
                caption: [
                    "Rather than building two separate component libraries, we built one and made it context-aware. A Primary Button is a single component. Its padding and sizing are governed by a scale table segmented into Large, Medium and Small. Drop it into a website template and it defaults to Large. Drop it into a product template and it defaults to Medium. One source, no duplication, consistent updates.",
                    "Color followed the same logic. The website is dark, the product is light — both inherited decisions rather than chosen ones. Rather than treating them as separate scales, we indexed them as modes of the same scale. Light and dark mode isn't a user-facing feature yet. The infrastructure has been there from the beginning.",
                ],
            },
            {
                media: [{ type: "image", src: "/projects/pentesttools/Tools.png" }],
                caption: [
                    "PentestTools has around 25 tools — reconnaissance, vulnerability scanning, exploitation. They were central to the business and completely invisible as a system. No icons, no color association, nothing that made one distinguishable from another except its name. Giving them a visual identity was one of the most important things built during this process, and it was the first project handed entirely to a junior team member: interview each tool owner, define an icon and a color family, deliver the complete set. It took a month.",
                    "Despite some early resistance, they're just part of what the product is - which is usually the sign that a foundational decision was the right one.",
                ],
            },
            {
                media: [{ type: "image", src: "/projects/pentesttools/Illustration.png" }],
                caption: [
                    "Once the tools had a visual identity, the next question was how far that language could stretch. The answer came through Spline - a 3D design tool that sits at a useful intersection of quality and speed. The style is isometric, clean, almost tactile.",
                    "What made it worth committing to wasn't the aesthetic alone but the underlying logic: a library of reusable elements that can be recombined into new compositions without starting from scratch each time. A new asset doesn't require a new production process. It requires pulling the right pieces and assembling them. That kind of scalability is what separates a visual system from a collection of one-offs.",
                ],
            },
            {
                media: [{ type: "image", src: "/projects/pentesttools/app_after-1.png" }, { type: "image", src: "/projects/pentesttools/app_newScan-1.png" }, { type: "image", src: "/projects/pentesttools/app_scanSetup-1.png" }],
                caption: [
                    "The product has undergone a miriad of transformations over time but the above ground-work helped define a clear direction and it simply became a matter of engineering bandwidth.",
                    "The old version of the app struggled with consistency across the board - this was the easy problem. The harder issues had to do with accommodating various intertwining flows, reworking tool settings and helping users gain value through scans quicker.",
                ],
            },
        ],
    },
    {
        slug: "uipath",
        title: "UiPath",
        image: "/projects/uipath.svg",
        hero: { type: "image", src: "/projects/uipath/v1.png" },
        intro: "Landing page for an UiPath regional event.",
        blocks: [
            {
                media: [{ type: "image", src: "/projects/uipath/v2.png" }, { type: "image", src: "/projects/uipath/v3.png" }],
                caption: [
                    "Various concepts have been explored in order to illustrate the idea of a breakthrough - the central theme of the event. Since the target audience was located in the APAC, resemblance to any local symbolism received bonus points. As such, the blooming lotus flower turned to be a winner but in a different, simpler interpretation.",
                ],
            },
            {
                media: [{ type: "image", src: "/projects/uipath/Homepage.png" }, { type: "image", src: "/projects/uipath/Live-event.png" }],
                caption: [
                    "The event homepage transitioned into a toned down version of the header that would allow for the live-stream to take center stage. Additionally, event milestones were integrated under the video in order to make the experience smoother for the on-line audience.",
                ],
            },
        ],
    },
    {
        slug: "myidentity",
        title: "MyIdentity",
        image: "/projects/myidentity.svg",
        hero: { type: "image", src: "/projects/myidentity/id-1.png" },
        intro: "Branding for a centralized authentication provider.",
        blocks: [
            {
                media: [{ type: "image", src: "/projects/myidentity/id-2.png" }, { type: "image", src: "/projects/myidentity/id-3.png" }, { type: "image", src: "/projects/myidentity/id-4.png" }],
                caption: [
                    "The symbol has been traced around the anatomy of an ID card. Furthermore, the dot is meant to convey a protective bubble and hints at the idea of privacy.",
                ],
            },
            {
                media: [{ type: "image", src: "/projects/myidentity/myid-Desktop-Home-2.png" }, { type: "image", src: "/projects/myidentity/mobile-preview.png" }],
                caption: [
                    "Product homepage.",
                ],
            },
            {
                media: [{ type: "video", src: "/projects/myidentity/myid_insta.mp4" }],
                caption: [
                    "\"The blob\" is an interactive element that is used in tandem with the identity and symbolizes the everchanging fingerprint of our online presence.",
                ],
            },
            {
                media: [{ type: "image", src: "/projects/myidentity/application-1.png" }, { type: "image", src: "/projects/myidentity/application-2.png" }, { type: "image", src: "/projects/myidentity/application-3.png" }],
                caption: [
                    "Various application examples.",
                ],
            },
        ],
    },
    {
        slug: "nova",
        title: "Nova",
        image: "/projects/nova.svg",
        hero: { type: "image", src: "/projects/nova/nova-website-3.png" },
        intro: "NOVA is a contemporary art festival that takes place yearly in Bucharest.",
        blocks: [
            {
                media: [{ type: "image", src: "/projects/nova/nova-page.png" }],
                caption: [
                    "This is the 2022 website iteration that I proudly designed.",
                    "The homepage of the event.",
                ],
            },
        ],
    },
    {
        slug: "copiii-explica-istoria",
        title: "Copiii Explică Istoria",
        image: "/projects/copiii-explica-istoria.svg",
        hero: { type: "image", src: "/projects/copiii-explica-istoria/Homepage-3.png" },
        intro: "Fun little project meant to offer children an alternative way of learning history through the lens of other children.",
        blocks: [
            {
                media: [{ type: "image", src: "/projects/copiii-explica-istoria/videoPage-2.png" }],
                caption: [
                    "The videos were the central pieces of the project so they have the main-stage in the homepage and across the website in general.",
                ],
            },
            {
                media: [{ type: "image", src: "/projects/copiii-explica-istoria/quizz.png" }],
                caption: [
                    "The quizzes were an important asset in evaluating the success of the project.",
                ],
            },
        ],
    },
    {
        slug: "everymatrix",
        title: "EveryMatrix",
        image: "/projects/everymatrix.svg",
        hero: { type: "image", src: "/projects/everymatrix/before-after-em.png" },
        intro: "Rebranding for a white-label gambling services provider.",
        blocks: [
            {
                media: [],
                caption: [
                    "The entire identity revolves around a simple and iconic symbol for the gambling industry - the dice. This theme is common across each of the EveryMatrix sub-brands.",
                ],
            },
            {
                media: [{ type: "image", src: "/projects/everymatrix/website_2.png" }],
                caption: [
                    "The dice theme has further permeated the entire range of assets including the homepage.",
                    "An oportunity for play was using the dice as a transparent container exposing artefacts symbolising various extensions of the brand.",
                ],
            },
            {
                media: [{ type: "image", src: "/projects/everymatrix/ice2016_stand_2.png" }],
                caption: [
                    "EveryMatrix had a strong presence at various international events so a sustained effort was made for a strong brand expression in the offline space.",
                ],
            },
            {
                media: [{ type: "image", src: "/projects/everymatrix/em_rollups.png" }],
                caption: [
                    "And the mandatory roll-ups.",
                ],
            },
            {
                media: [{ type: "video", src: "/projects/everymatrix/PM-featurePresentation.mp4" }],
                caption: [
                    "For such events I often produced video presentations for various EM products that acted both as a good onboarding hook and made the stands look livelier.",
                ],
            },
            {
                media: [{ type: "image", src: "/projects/everymatrix/before-2.png" }, { type: "image", src: "/projects/everymatrix/after-2.png" }],
                caption: [
                    "Evolution.",
                    "Over time the symbol has suffered a few qualitative improvements. The symmetrical lateral faces in the initial version have been skewed slightly as to force a sense of realism while being minimally distracting.",
                ],
            },
            {
                media: [{ type: "image", src: "/projects/everymatrix/9to5.jpg" }, { type: "image", src: "/projects/everymatrix/testingFromScratch.png" }, { type: "image", src: "/projects/everymatrix/dexter.png" }, { type: "image", src: "/projects/everymatrix/cristmasParty.png" }],
                caption: [
                    "Throughout the years, a lot of fun has been had making various posters for internal events. These have all been made from scratch in Cinema4D.",
                ],
            },
        ],
    },
    {
        slug: "julles",
        title: "Julles",
        image: "/projects/julles.svg",
        hero: { type: "image", src: "/projects/julles/identity_2.png" },
        intro: "A fun little project for a hair-removal salon.",
        blocks: [
            {
                media: [{ type: "image", src: "/projects/julles/show_hair.png" }],
                caption: [
                    "The main challenge was to avoid the usual \"show body-parts\" approach in order to differentiate this new player from the rest of the bunch.",
                    "The identity is a monogram allusive to a flower. The floral motif will also be central in the brand expression as a whole.",
                ],
            },
            {
                media: [{ type: "image", src: "/projects/julles/A4-in-action-1.png" }, { type: "image", src: "/projects/julles/Flying_Leaflet_Mockup_3-1.png" }, { type: "image", src: "/projects/julles/reel3.png" }, { type: "image", src: "/projects/julles/reel1.png" }, { type: "image", src: "/projects/julles/reel2.png" }],
                caption: [
                    "Flowers have a lot of semblance to the human nature - both in their fragility and complexity. Simmetry was one way of further bridging this semblance and isolate the characteristics I saw as being more fitting in suggesting pilosity.",
                ],
            },
            {
                media: [{ type: "image", src: "/projects/julles/jl-2.png" }],
                caption: [
                    "The advent of generative AI has allowed exploring a new set of possibilities in evolving the initial concept. This time, the hair is the humanizing element but it's instead shown as a feature of fruits.",
                    "A good end result is quite hard to negociate but it is still easier than commiting to a full-scale 3D process that would otherwise be extremely hard to justify business wise.",
                ],
            },
        ],
    },
];

// Dummy homepage list, used when Sanity has no projects yet.
export const projects: ListedProject[] = projectPages.map(({ title, slug, image }) => ({ title, slug, image }));


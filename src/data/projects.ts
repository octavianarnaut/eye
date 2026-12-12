// Dummy project list for the homepage. Edit freely.
// `image`: shown under the cursor while hovering the row. A path under public/.
// The current ones are placeholders in public/projects/; swap in real images (jpg/png/webp) any time.
export interface ListedProject {
    title: string;
    image?: string;
}

export const projects: ListedProject[] = [
    { title: "PentestTools", image: "/projects/pentesttools.svg" },
    { title: "UiPath", image: "/projects/uipath.svg" },
    { title: "MyIdentity", image: "/projects/myidentity.svg" },
    { title: "Nova", image: "/projects/nova.svg" },
    { title: "Copiii Explică Istoria", image: "/projects/copiii-explica-istoria.svg" },
    { title: "EveryMatrix", image: "/projects/everymatrix.svg" },
    { title: "Julles", image: "/projects/julles.svg" },
];

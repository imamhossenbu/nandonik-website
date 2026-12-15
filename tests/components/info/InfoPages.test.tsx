import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("react-hot-toast", () => ({ default: Object.assign(vi.fn(), { success: vi.fn(), error: vi.fn() }) }));

import AboutPage from "@/app/(store)/about/page";
import ContactPage from "@/app/(store)/contact/page";
import ReturnPolicyPage from "@/app/(store)/return-policy/page";
import { DEFAULTS } from "@/lib/content/defaults";
import * as content from "@/lib/api/content";

describe("info pages", () => {
  it("about tells the story, values and links to shop", async () => {
    render(await AboutPage());
    expect(screen.getByRole("heading", { level: 1, name: "আমাদের সম্পর্কে" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "আমাদের গল্প" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "আমাদের মূল্যবোধ" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /শপিং শুরু করুন/ })).toHaveAttribute("href", "/shop");
  });

  it("return policy lists the steps, eligibility and refund info", async () => {
    render(await ReturnPolicyPage());
    expect(screen.getByRole("heading", { level: 1, name: "রিটার্ন পলিসি" })).toBeInTheDocument();
    expect(screen.getByRole("list", { name: "রিটার্নের ধাপ" }).querySelectorAll(":scope > li")).toHaveLength(4);
    expect(screen.getByRole("heading", { name: "রিটার্ন করা যাবে" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "রিটার্ন করা যাবে না" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "রিফান্ড" })).toBeInTheDocument();
  });

  it("both pages show what the owner wrote, and leave out a part that was emptied", async () => {
    const spy = vi.spyOn(content, "getContent").mockResolvedValue({
      ...DEFAULTS,
      aboutPage: { ...DEFAULTS.aboutPage, title: "আমরা কারা", story: "প্রথম কথা\n\nদ্বিতীয় কথা", stats: [{ value: "{categories}", label: "ধরনের পণ্য" }], values: [], notes: [{ category: "honey", text: "আমার নিজের মধুর কথা" }] },
      returnPage: { ...DEFAULTS.returnPage, title: "ফেরতের নিয়ম", steps: [{ icon: "phone", title: "ফোন করুন", text: "নম্বর {phone}" }], yes: [{ text: "ভাঙা এলে" }], notes: [] },
    });
    const about = render(await AboutPage());
    expect(screen.getByRole("heading", { level: 1, name: "আমরা কারা" })).toBeInTheDocument();
    expect(screen.getByText("দ্বিতীয় কথা").tagName).toBe("P");
    expect(screen.getByText("আমার নিজের মধুর কথা")).toBeInTheDocument();
    expect(about.container.textContent).not.toContain("{categories}");
    expect(screen.queryByRole("heading", { name: DEFAULTS.aboutPage.valuesTitle })).toBeNull();
    about.unmount();
    const returns = render(await ReturnPolicyPage());
    expect(screen.getByRole("heading", { level: 1, name: "ফেরতের নিয়ম" })).toBeInTheDocument();
    expect(screen.getByRole("list", { name: "রিটার্নের ধাপ" }).querySelectorAll(":scope > li")).toHaveLength(1);
    expect(screen.getByText("ভাঙা এলে")).toBeInTheDocument();
    expect(returns.container.textContent).not.toContain("{phone}");
    expect(screen.queryByRole("heading", { name: DEFAULTS.returnPage.notesTitle })).toBeNull();
    spy.mockRestore();
  });

  it("contact shows a callable phone, the form and FAQ", async () => {
    render(await ContactPage());
    expect(screen.getByRole("heading", { level: 1, name: "যোগাযোগ" })).toBeInTheDocument();
    expect(screen.getAllByRole("link").some((a) => a.getAttribute("href")?.startsWith("tel:"))).toBe(true);
    expect(screen.getByRole("button", { name: /বার্তা পাঠান/ })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "সাধারণ প্রশ্ন" })).toBeInTheDocument();
  });
});

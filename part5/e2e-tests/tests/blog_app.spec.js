import { test, expect, beforeEach, describe } from "@playwright/test";
import { loginWith, createBlog } from "./helper.js";

describe("Blog app", () => {
  beforeEach(async ({ page, request }) => {
    await request.post("http://localhost:5173/api/testing/reset");
    await request.post("http://localhost:5173/api/users", {
      data: {
        name: "Test User",
        username: "testuser",
        password: "salainen",
      },
    });

    await page.goto("http://localhost:5173");
  });

  describe("Login", () => {
    test("succeeds with correct credentials", async ({ page }) => {
      await loginWith(page, "testuser", "salainen");
      await expect(page.getByRole("button", { name: "logout" })).toBeVisible();
    });

    test("fails with wrong credentials", async ({ page }) => {
      await loginWith(page, "testuser", "wrong");

      await expect(page.locator(".error")).toContainText(
        "wrong username or password",
      );
      await expect(
        page.getByRole("button", { name: "logout" }),
      ).not.toBeVisible();
      await expect(page.getByText("Log in to application")).toBeVisible();
    });
  });

  describe("When logged in", () => {
    beforeEach(async ({ page }) => {
      await loginWith(page, "testuser", "salainen");
      await expect(page.getByRole("button", { name: "logout" })).toBeVisible();
    });

    test("a logged-in user can create a blog", async ({ page }) => {
      await createBlog(page, {
        title: "A blog created by playwright",
        author: "Playwright Author",
        url: "https://example.com/playwright",
      });

      await expect(
        page.getByRole("link", {
          name: "A blog created by playwright Playwright Author",
        }),
      ).toBeVisible();
      await expect(page.locator(".success")).toContainText(
        "a new blog A blog created by playwright by Playwright Author added",
      );
    });

    test("a logged-in user can like a blog", async ({ page }) => {
      await createBlog(page, {
        title: "A blog to like",
        author: "Like Author",
        url: "https://example.com/like",
      });

      await page
        .getByRole("link", { name: "A blog to like Like Author" })
        .click();
      await expect(page.getByText("0 likes")).toBeVisible();

      await page.getByRole("button", { name: "like", exact: true }).click();
      await expect(page.getByText("1 likes")).toBeVisible();
    });

    test("a logged-in user can delete a blog", async ({ page }) => {
      await createBlog(page, {
        title: "A blog to delete",
        author: "Delete Author",
        url: "https://example.com/delete",
      });

      await page
        .getByRole("link", { name: "A blog to delete Delete Author" })
        .click();

      let dialogMessage = "";
      page.once("dialog", async (dialog) => {
        dialogMessage = dialog.message();
        await dialog.accept();
      });

      await page.getByRole("button", { name: "remove" }).click();

      await expect(page.locator(".success")).toContainText(
        "blog A blog to delete removed",
      );
      await expect(
        page.getByRole("link", { name: "A blog to delete Delete Author" }),
      ).not.toBeVisible();
      expect(dialogMessage).toBe(
        "Remove blog A blog to delete by Delete Author",
      );
    });
  });
});

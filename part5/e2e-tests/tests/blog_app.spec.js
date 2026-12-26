import { test, expect, beforeEach, describe } from "@playwright/test";
import { loginWith, createBlog, likeBlog } from "./helper.js";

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

  test("Login form is shown", async ({ page }) => {
    await expect(page.getByText("Log in to application")).toBeVisible();
    await expect(page.locator('input[name="Username"]')).toBeVisible();
    await expect(page.locator('input[name="Password"]')).toBeVisible();
    await expect(page.getByRole("button", { name: "login" })).toBeVisible();
  });

  describe("Login", () => {
    test("succeeds with correct credentials", async ({ page }) => {
      await loginWith(page, "testuser", "salainen");

      await expect(page.getByText("Test User logged in")).toBeVisible();
    });

    test("fails with wrong credentials", async ({ page }) => {
      await loginWith(page, "testuser", "wrong");

      await expect(page.locator(".error")).toContainText(
        "wrong username or password",
      );
      await expect(page.getByText("Test User logged in")).not.toBeVisible();
      await expect(page.getByText("Log in to application")).toBeVisible();
    });
  });

  describe("When logged in", () => {
    beforeEach(async ({ page }) => {
      await loginWith(page, "testuser", "salainen");
      await expect(page.getByText("Test User logged in")).toBeVisible();
    });

    test("a new blog can be created", async ({ page }) => {
      await createBlog(page, {
        title: "A blog created by playwright",
        author: "Playwright Author",
        url: "https://example.com/playwright",
      });

      await expect(
        page.getByText("A blog created by playwright Playwright Author"),
      ).toBeVisible();
      await expect(page.locator(".success")).toContainText(
        "a new blog A blog created by playwright by Playwright Author added",
      );
    });
    test("a blog can be liked", async ({ page }) => {
      await createBlog(page, {
        title: "A blog to like",
        author: "Like Author",
        url: "https://example.com/like",
      });

      await page.getByRole("button", { name: "view" }).click();
      await expect(page.getByText("likes 0")).toBeVisible();

      await page.getByRole("button", { name: "like", exact: true }).click();
      await expect(page.getByText("likes 1")).toBeVisible();
    });
    test("a blog can be deleted by the user who added it", async ({ page }) => {
      await createBlog(page, {
        title: "A blog to delete",
        author: "Delete Author",
        url: "https://example.com/delete",
      });

      await page.getByRole("button", { name: "view" }).click();

      let dialogMessage = "";
      page.once("dialog", async (dialog) => {
        dialogMessage = dialog.message();
        await dialog.accept();
      });

      await page.getByRole("button", { name: "remove" }).click();

      await expect(
        page.getByText("A blog to delete Delete Author"),
      ).not.toBeVisible();
      await expect(page.locator(".success")).toContainText(
        "blog A blog to delete removed",
      );
      expect(dialogMessage).toBe(
        "Remove blog A blog to delete by Delete Author",
      );
    });
    test("only the user who added the blog sees the delete button", async ({
      page,
      request,
    }) => {
      await request.post("http://localhost:5173/api/users", {
        data: {
          name: "Other User",
          username: "otheruser",
          password: "salainen",
        },
      });

      await createBlog(page, {
        title: "A blog with an owner",
        author: "Owner Author",
        url: "https://example.com/owner",
      });

      await page.getByRole("button", { name: "view" }).click();
      await expect(page.getByRole("button", { name: "remove" })).toBeVisible();

      await page.getByRole("button", { name: "logout" }).click();
      await loginWith(page, "otheruser", "salainen");
      await expect(page.getByText("Other User logged in")).toBeVisible();

      await page.getByRole("button", { name: "view" }).click();
      await expect(page.getByText("https://example.com/owner")).toBeVisible();
      await expect(
        page.getByRole("button", { name: "remove" }),
      ).not.toBeVisible();
    });
    test("blogs are ordered by likes, most liked first", async ({ page }) => {
      await createBlog(page, {
        title: "Second place blog",
        author: "Order Author",
        url: "https://example.com/second",
      });
      await createBlog(page, {
        title: "Third place blog",
        author: "Order Author",
        url: "https://example.com/third",
      });
      await createBlog(page, {
        title: "First place blog",
        author: "Order Author",
        url: "https://example.com/first",
      });

      await likeBlog(page, "First place blog", 2);
      await likeBlog(page, "Second place blog", 1);

      const blogs = page.locator(".blog");
      await expect(blogs).toHaveCount(3);
      await expect(blogs.nth(0)).toContainText("First place blog");
      await expect(blogs.nth(1)).toContainText("Second place blog");
      await expect(blogs.nth(2)).toContainText("Third place blog");
    });
  });
});

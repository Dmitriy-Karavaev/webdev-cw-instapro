import { POSTS_PAGE } from "../routes.js";
import { renderHeaderComponent } from "./header-component.js";
import { formatDistanceToNow } from "./posts-page-component.js";

const IMAGE_FALLBACK =
  "data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 800 600%22%3E%3Crect fill=%22%23e0e0e0%22 width=%22800%22 height=%22600%22/%3E%3Ctext x=%2250%25%22 y=%2250%25%22 text-anchor=%22middle%22 fill=%22%23555%22 font-family=%22Arial%22 font-size=%2224%22%3EНе удалось загрузить изображение%3C/text%3E%3C/svg%3E";

const AVATAR_FALLBACK =
  "data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22%3E%3Crect fill=%22%23e0e0e0%22 width=%22100%22 height=%22100%22/%3E%3C/svg%3E";

export function renderUserPostsPageComponent({
  appEl,
  posts,
  user,
  goToPage,
  onLikeClick,
}) {
  const postsHtml = posts
    .map((post) => {
      const likesCount = (post.likes || []).length;
      const isLiked =
        post.isLiked ??
        (post.likes || []).some((likeUser) => likeUser.id === user?.id);
      const likeIcon = isLiked
        ? "./assets/images/like-active.svg"
        : "./assets/images/like-not-active.svg";

      const avatarSrc = post.user.imageUrl || AVATAR_FALLBACK;
      const postImageSrc = post.imageUrl || IMAGE_FALLBACK;

      return `
        <li class="post" data-post-id="${post.id}">
          <div class="post-image-container">
            <img class="post-image" src="${postImageSrc}"
                 onerror="this.onerror=null; this.src='${IMAGE_FALLBACK}';">
          </div>
          <div class="post-likes">
            <button data-post-id="${post.id}" class="like-button">
              <img src="${likeIcon}">
            </button>
            <p class="post-likes-text">
              Нравится: <strong>${likesCount}</strong>
            </p>
          </div>
          <p class="post-text">
            <span class="user-name">${post.user.name}</span>
            ${post.description}
          </p>
          <p class="post-date">
            ${formatDistanceToNow(post.createdAt)}
          </p>
        </li>`;
    })
    .join("");

  // Автор берётся из первого поста — все посты на странице его
  const author = posts.length ? posts[0].user : null;

  const appHtml = `
    <div class="page-container">
      <div class="header-container"></div>
      ${
        author
          ? `<div class="posts-user-header">
              <img src="${author.imageUrl || AVATAR_FALLBACK}"
                   class="post-header__user-image"
                   onerror="this.onerror=null; this.src='${AVATAR_FALLBACK}';">
              <div>
                <p class="post-header__user-name">${author.name}</p>
                <p class="posts-user-header__counter">Публикаций: ${posts.length}</p>
              </div>
             </div>`
          : `<p class="posts-user-header__counter">У пользователя пока нет постов</p>`
      }
      <button class="button" id="back-to-posts-button">← Вернуться в ленту</button>
      <ul class="posts">${postsHtml}</ul>
    </div>`;

  appEl.innerHTML = appHtml;

  renderHeaderComponent({
    element: appEl.querySelector(".header-container"),
    user,
    goToPage,
  });

  appEl.querySelector("#back-to-posts-button").addEventListener("click", () => {
    goToPage(POSTS_PAGE);
  });

  for (let likeButton of document.querySelectorAll(".like-button")) {
    likeButton.addEventListener("click", () => {
      onLikeClick({ postId: likeButton.dataset.postId });
    });
  }
}
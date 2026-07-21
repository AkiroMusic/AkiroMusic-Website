<template>
  <section id="register" class="platform-section" ref="elementRef">
    <div class="platform-bg">
      <img src="/img/background/Music Links.webp" alt="" class="bg-image" loading="lazy" decoding="async" />
    </div>
    <div class="platform-content" :class="{ visible: isInView }">
      <h2 class="section-title">Music Platforms</h2>
      <div class="platform-grid">
        <a
          v-for="(platform, index) in platforms"
          :key="platform.name"
          :href="platform.url"
          target="_blank"
          rel="noopener noreferrer"
          class="platform-card glass-card"
          :class="{ visible: isInView }"
          :style="{
            '--brand-color': platform.color,
            animationDelay: `${0.1 + index * 0.08}s`
          }"
        >
          <img :src="platform.icon" :alt="platform.name + ' icon'" class="platform-icon" loading="lazy" />
          <span class="platform-name">{{ platform.name }}</span>
          <span class="platform-desc">{{ platform.description }}</span>
        </a>
      </div>
    </div>
  </section>
</template>

<script setup>
import { useInView } from '../../composables/useInView'

const { elementRef, isInView } = useInView({ threshold: 0.2 })

const platforms = [
  {
    icon: '/img/icons/netease.svg',
    name: 'NetEase Cloud Music',
    description: 'Official Artist Page',
    url: 'https://music.163.com/#/artist?id=47966143',
    color: '#E60026'
  },
  {
    icon: '/img/icons/qq-music.ico',
    name: 'QQ Music',
    description: 'Listen to My Tracks',
    url: 'https://y.qq.com/n/ryqq/singer/003qWlyY39YXFo',
    color: '#31C27C'
  },
  {
    icon: '/img/icons/bilibili.svg',
    name: 'BiliBili',
    description: 'Music Content',
    url: 'https://m.bilibili.com/space/412877576',
    color: '#FB7299'
  },
  {
    icon: '/img/icons/soundcloud.svg',
    name: 'SoundCloud',
    description: 'Releases & Remixes',
    url: 'https://soundcloud.com/akirowww',
    color: '#FF5500'
  },
  {
    icon: '/img/icons/spotify.svg',
    name: 'Spotify',
    description: 'Stream & Follow',
    url: 'https://open.spotify.com/user/317elrvvnhorz6qfhn4math5o4h4?si=027d3dda0bf54e7d',
    color: '#1DB954'
  },
  {
    icon: '/img/icons/youtube.svg',
    name: 'YouTube',
    description: 'Music Videos',
    url: 'https://www.youtube.com/@AkiroMusic',
    color: '#FF0000'
  },
  {
    icon: '/img/icons/instagram.svg',
    name: 'Instagram',
    description: 'Behind the Scenes',
    url: 'https://www.instagram.com/akiromusicofficial/',
    color: '#E4405F'
  },
  {
    icon: '/img/icons/github.svg',
    name: 'GitHub',
    description: 'Code & Projects',
    url: 'https://github.com/AkiroMusic',
    color: '#8B5CF6'
  },
  {
    icon: '/img/icons/discord.svg',
    name: 'Discord',
    description: 'Connect & Chat',
    url: 'https://discord.com/users/743371092609204294',
    color: '#5865F2'
  }
]
</script>

<style scoped>
.platform-section {
  position: relative;
  width: 100%;
  height: 100vh;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
}

.platform-bg {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 0;
}

.bg-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  opacity: 0.15;
}

.platform-content {
  position: relative;
  z-index: 2;
  max-width: 900px;
  width: 100%;
  padding: var(--spacing-xl);
  padding-top: 70px;
  opacity: 0;
  transition: opacity 0.8s ease;
}

.platform-content.visible {
  opacity: 1;
}

.section-title {
  text-align: center;
  color: var(--color-accent);
  margin-bottom: var(--spacing-2xl);
  font-size: 2rem;
}

/* ── Grid layout ── */
.platform-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: var(--spacing-lg);
}

/* ── Platform card ── */
.platform-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--spacing-sm);
  padding: var(--spacing-xl) var(--spacing-lg);
  text-decoration: none;
  text-align: center;
  opacity: 0;
  transform: translateY(20px);
  transition: all 0.4s cubic-bezier(0.22, 1, 0.36, 1);
}

.platform-card.visible {
  animation: cardAppear 0.5s cubic-bezier(0.22, 1, 0.36, 1) forwards;
}

.platform-card:hover {
  transform: translateY(-8px);
  box-shadow: 0 0 30px color-mix(in srgb, var(--brand-color) 25%, transparent);
  border-color: color-mix(in srgb, var(--brand-color) 37%, transparent);
}

.platform-icon {
  width: 40px;
  height: 40px;
  object-fit: contain;
  filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.3));
}

.platform-name {
  font-family: var(--font-display);
  font-size: var(--font-size-small);
  color: var(--color-text);
  font-weight: var(--font-weight-medium);
  line-height: 1.2;
}

.platform-desc {
  font-family: var(--font-body);
  font-size: var(--font-size-xs);
  color: var(--color-text-muted);
  line-height: 1.4;
}

/* ── Entry animation ── */
@keyframes cardAppear {
  0% {
    opacity: 0;
    transform: translateY(20px);
  }
  100% {
    opacity: 1;
    transform: translateY(0);
  }
}

@media (max-width: 768px) {
  .section-title {
    font-size: 1.6rem;
    margin-bottom: var(--spacing-xl);
  }

  .platform-grid {
    grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
    gap: var(--spacing-md);
  }

  .platform-card {
    padding: var(--spacing-lg) var(--spacing-md);
  }

  .platform-icon {
    width: 32px;
    height: 32px;
  }
}

@media (max-width: 480px) {
  .section-title {
    font-size: 1.3rem;
    margin-bottom: var(--spacing-lg);
  }

  .platform-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: var(--spacing-sm);
  }

  .platform-card {
    padding: var(--spacing-md);
  }

  .platform-icon {
    width: 28px;
    height: 28px;
  }

  .platform-name {
    font-size: var(--font-size-xs);
  }

  .platform-desc {
    display: none;
  }
}
</style>

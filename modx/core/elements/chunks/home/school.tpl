<section class="home-school" id="home-recipes" aria-labelledby="home-school-title">
    <div class="container">
      <header class="home-school-head">
        <span class="eyebrow">От первого замеса до румяной корочки</span>
        <h2 id="home-school-title">Школа домашнего хлеба</h2>
        <p>Рецепты, знания и маленькие секреты большой выпечки.</p>
      </header>
      <div class="home-school-grid">
        {set $recipeFeatureJson = '!hfRecipes' | snippet : ['mode' => 'home']}
        {set $recipeFeatureData = $recipeFeatureJson | fromJSON}
        {set $recipeFeature = $recipeFeatureData.feature}
        {if $recipeFeature.id?}
            <a class="home-school-feature" href="{$recipeFeature.url|escape}">
                <div class="home-school-photo"><img src="{$recipeFeature.cover|escape}" alt="{$recipeFeature.cover_alt|escape}" loading="lazy" decoding="async"><span>Рецепт для вдохновения</span></div>
                <div class="home-school-copy"><div class="home-school-meta"><span>{$recipeFeature.duration|escape}</span><span>{$recipeFeature.weight_text|escape} г теста</span><span>{$recipeFeature.type_label|escape}</span></div><h3>{$recipeFeature.title|escape}</h3><p>{$recipeFeature.description|escape}</p><span class="home-school-cta">Открыть рецепт ↗</span><small>Фото иллюстративное</small></div>
            </a>
        {else}
            <a class="home-school-feature" href="/recipes/">
                <div class="home-school-photo"><img src="/assets/hlebforma/home/bread/round.webp" alt="Домашний хлеб" loading="lazy" decoding="async"><span>Рецепты хлеба</span></div>
                <div class="home-school-copy"><h3>Что испечь дома</h3><p>Рецепты на закваске и дрожжах, пересчёт ингредиентов и подбор подходящей формы. Новые материалы скоро появятся.</p><span class="home-school-cta">Все рецепты ↗</span></div>
            </a>
        {/if}
        <div class="home-school-reading">
          <h3>Полезно знать</h3>
          <ol class="home-school-list"><li><a href="/blog/kak-vybrat-korzinku/"><span class="home-school-num" aria-hidden="true">01</span><span class="home-school-item"><strong>Как выбрать корзинку для расстойки</strong><small>Форма, размер и вес теста</small></span><span class="home-school-arrow" aria-hidden="true">↗</span></a></li><li><a href="/blog/kruglaya-ili-ovalnaya/"><span class="home-school-num" aria-hidden="true">02</span><span class="home-school-item"><strong>Круглая или овальная?</strong><small>Выбираем форму будущего хлеба</small></span><span class="home-school-arrow" aria-hidden="true">↗</span></a></li><li><a href="/blog/11-kak-obrabatyvat-korzinki-pered-pervym-ispolzovaniem/"><span class="home-school-num" aria-hidden="true">03</span><span class="home-school-item"><strong>Как ухаживать за ротангом</strong><small>Подготовка и хранение корзинок</small></span><span class="home-school-arrow" aria-hidden="true">↗</span></a></li><li><a href="/blog/6-chto-takoe-rasstojka-testa-i-kak-ee-delat/"><span class="home-school-num" aria-hidden="true">04</span><span class="home-school-item"><strong>Секреты правильной расстойки</strong><small>От формования до выпечки</small></span><span class="home-school-arrow" aria-hidden="true">↗</span></a></li></ol>
          <nav class="home-school-links" aria-label="Статьи и рецепты">
            <a class="home-editorial-link" href="/blog/">Все статьи и советы <span aria-hidden="true">↗</span></a>
            <a class="home-editorial-link" href="/recipes/">Все рецепты хлеба <span aria-hidden="true">↗</span></a>
          </nav>
        </div>
      </div>
    </div>
  </section>

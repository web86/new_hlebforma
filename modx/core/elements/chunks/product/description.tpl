{set $breadStory = ''}
{if $gallery[1]?}
    {if $gallery[1].medium?}
        {set $breadStory = $gallery[1].medium}
    {elseif $gallery[1].large?}
        {set $breadStory = $gallery[1].large}
    {elseif $gallery[1].url?}
        {set $breadStory = $gallery[1].url}
    {/if}
{/if}
{if $_modx->resource.content}
    <section class="pdp-description{if $breadStory} pdp-story{/if}" aria-labelledby="pdp-description-title">
        {if $breadStory}
            <figure class="pdp-story-visual"><img src="{$breadStory|escape}" alt="Готовый хлеб" loading="lazy" decoding="async"><figcaption>Готовый хлеб</figcaption></figure>
        {/if}
        <div class="pdp-story-copy">
            <h2 id="pdp-description-title" class="pdp-section-title">О товаре</h2>
            <div class="pdp-richtext">{$_modx->resource.content}</div>
        </div>
    </section>
{/if}
<section class="pdp-facts" aria-labelledby="pdp-facts-title">
    <h2 id="pdp-facts-title" class="pdp-section-title">Полезно знать</h2>
    {if $product.dough_min[0]?}
        <details><summary>Как подобрать размер?</summary><p>Ориентируйтесь на вес тестовой заготовки до выпечки и размеры, указанные в характеристиках выбранной модели.</p></details>
    {elseif $product.dough_max[0]?}
        <details><summary>Как подобрать размер?</summary><p>Ориентируйтесь на вес тестовой заготовки до выпечки и размеры, указанные в характеристиках выбранной модели.</p></details>
    {/if}
    <details><summary>Доставка и оплата</summary><p>Уточнить условия доставки и оплаты можно у магазина. <a href="#contacts">Связаться с нами ↗</a></p></details>
    <details><summary>Оптовым покупателям</summary><p>Если вам нужно несколько корзинок или партия для пекарни, <a href="#contacts">свяжитесь с магазином</a> для согласования количества и условий.</p></details>
</section>

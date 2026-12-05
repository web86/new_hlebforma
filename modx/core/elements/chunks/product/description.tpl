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
<div class="pdp-information{if !$isBasket} pdp-information-single{/if}">
    {if $isBasket}{include 'file:chunks/product/instructions.tpl'}{/if}
    {include 'file:chunks/product/facts.tpl' isBasket=$isBasket capacity=$capacity}
</div>

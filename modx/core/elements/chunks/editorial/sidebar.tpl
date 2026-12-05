<aside class="ar-right-rail" aria-label="Полезные сведения и товары">
    {if $ed.current.facts}
        <section class="ar-facts"><h2>Что важно знать</h2><ul>{foreach $ed.current.facts as $fact}<li>{$fact|escape}</li>{/foreach}</ul></section>
    {/if}
    {if $ed.recommended}
        <section class="ar-sidebar-promo" aria-labelledby="ar-promo-title">
            <div class="ar-slider" data-ar-slider aria-label="Подборка корзинок" aria-roledescription="карусель">
                <div class="ar-promo-head"><h2 id="ar-promo-title">Из каталога</h2><button type="button" class="ar-slider-pause" data-ar-toggle aria-label="Приостановить смену товаров" hidden>Ⅱ</button></div>
                <div class="ar-slides">
                    {foreach $ed.recommended as $idx => $item}
                        <div class="ar-slide" data-ar-slide data-active="{if $idx == 0}true{else}false{/if}"{if $idx != 0} aria-hidden="true" inert{/if}>{include 'file:chunks/editorial/product.tpl' item=$item}</div>
                    {/foreach}
                </div>
                <span class="ar-sr-only" data-ar-slider-status role="status"></span>
            </div>
        </section>
    {else}
        <section class="ar-sidebar-promo"><h2>Из каталога</h2><p>Подберите корзинку для своей выпечки.</p><a class="button button-outline" href="/katalog/">В каталог ↗</a></section>
    {/if}
</aside>

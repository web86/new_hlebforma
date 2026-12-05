{* Replace this chunk's details with MIGX TV output later. First entry stays open. *}
<section class="pdp-facts" aria-labelledby="pdp-facts-title">
    <h2 id="pdp-facts-title" class="pdp-section-title">Полезно знать</h2>
    {if $isBasket}
        <details open><summary>Материал и уход</summary><p>После расстойки удалите остатки муки сухой мягкой щёткой. Дайте корзинке полностью просохнуть перед хранением. Не ставьте ротанговую корзинку в духовку.</p></details>
        <details><summary>Как подобрать размер?</summary><p>Ориентируйтесь на вес тестовой заготовки до выпечки и размеры выбранной модели.{if $capacity} Вместимость этой модели — {$capacity|escape}.{/if}</p></details>
    {/if}
    <details{if !$isBasket} open{/if}><summary>Доставка и оплата</summary><p>Уточнить условия доставки и оплаты можно у магазина. <a href="#contacts">Связаться с нами ↗</a></p></details>
    <details><summary>Оптовым покупателям</summary><p>Если вам нужно несколько корзинок или партия для пекарни, <a href="#contacts">свяжитесь с магазином</a> для согласования количества и условий.</p></details>
</section>

const px = (id, w = 1600, h = 900) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${w}&h=${h}&fit=crop`;

export const PAGE_IMAGES = {
  home: px(2351722),
  about: px(8814997),
  doctrine: px(2258251),
  leadership: px(5875103),
  ministries: px(8814998),
  projects: px(9090747),
  events: px(2774556),
  news: px(39523813),
  gallery: px(9090746),
  partners: px(3184418),
  contact: px(6646926),
  prayerRequest: px(12999658),
  donate: px(6646923),
  sermons: px(8815009),
  impact: px(6646918),
};

export const CARD_IMAGES = {
  event: px(2774556, 900, 700),
  news: px(39523813, 900, 700),
  ministry: px(8814998, 900, 700),
};

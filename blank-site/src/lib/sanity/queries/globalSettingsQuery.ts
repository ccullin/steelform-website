  import { client } from '../client'

  export const getGlobalSettings = async () => {
    const query = `
      *[_type == 'globalSettings'][0]{
        _id,
        businessName,
        siteUrl,
        phoneNumber,
        emailAddress,
        businessAddress,
        ABN,
        socialLinks,
        primaryCtaLabel,
        secondaryCtaLabel,
        logoForLightBackground,
        logoForDarkBackground,
        faviconForLightBackground,
        faviconForDarkBackground,
        seo {
          titleSuffix,
          defaultDescription,
          siteOgImage
        }
      }
    `

    return client.fetch(query)
  }
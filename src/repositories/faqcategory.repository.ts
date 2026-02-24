import {inject, Getter} from '@loopback/core';
import {DefaultCrudRepository, repository, HasManyRepositoryFactory} from '@loopback/repository';
import {OnemealDataSource} from '../datasources';
import {Faqcategory, FaqcategoryRelations, Faq} from '../models';
import {FaqRepository} from './faq.repository';

export class FaqcategoryRepository extends DefaultCrudRepository<
  Faqcategory,
  typeof Faqcategory.prototype.id,
  FaqcategoryRelations
> {

  public readonly faqs: HasManyRepositoryFactory<Faq, typeof Faqcategory.prototype.id>;

  constructor(
    @inject('datasources.onemeal') dataSource: OnemealDataSource, @repository.getter('FaqRepository') protected faqRepositoryGetter: Getter<FaqRepository>,
  ) {
    super(Faqcategory, dataSource);
    this.faqs = this.createHasManyRepositoryFactoryFor('faqs', faqRepositoryGetter,);
    this.registerInclusionResolver('faqs', this.faqs.inclusionResolver);
  }
}
